import "@tests/helpers/env";
import { after, afterEach, before, mock, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
let ctx: CurrentAcademicContext | null = null;
let school: AcademicScope;
mock.module("@/services/e-learning/shared/academic-calendar", { namedExports: { getCurrentAcademicContext: async () => ctx } });
mock.module("@/services/marketplace/notifications/notification.service", { namedExports: { notifyAdmins: async () => {} } });
let lessons: typeof import("@/services/e-learning/learning-ai/lessons"), worker: typeof import("@/services/e-learning/learning-ai/worker"), revisionWorker: typeof import("@/services/e-learning/revision-questions/worker"), snapshots: typeof import("@/services/e-learning/learning-ai/snapshot"), revision: typeof import("@/services/e-learning/learning-ai/revision");
const students: string[] = [], materials: string[] = [], offerings: string[] = [];
const originalFetch = globalThis.fetch;
let docId = "", lastConcept = "", mode = "ok", decisionAction = "RECAP", signals: string[] = [];
const fetches: string[] = [];
before(async () => {
  lessons = await import("@/services/e-learning/learning-ai/lessons"); worker = await import("@/services/e-learning/learning-ai/worker"); revisionWorker = await import("@/services/e-learning/revision-questions/worker"); snapshots = await import("@/services/e-learning/learning-ai/snapshot"); revision = await import("@/services/e-learning/learning-ai/revision");
});
afterEach(async () => {
  globalThis.fetch = originalFetch;
  const plans = await elearningDb.learningPlan.findMany({ where: { version: { materialId: { in: materials } } }, select: { id: true } });
  const planIds = plans.map(p => p.id);
  const actionIds = (await elearningDb.learningLessonAction.findMany({ where: { run: { studentId: { in: students } } }, select: { id: true } })).map(a => a.id);
  await elearningDb.orchestratorDecision.deleteMany({ where: { actionId: { in: actionIds } } });
  await elearningDb.learningEvaluation.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionSessionItem.deleteMany({ where: { session: { studentId: { in: students } } } });
  await elearningDb.revisionSession.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionReviewLog.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionQuestionProvenance.deleteMany({ where: { teachingEvent: { studentId: { in: students } } } });
  await elearningDb.revisionStudentCard.deleteMany({ where: { studentId: { in: students } } });
  const questionIds = (await elearningDb.revisionQuestion.findMany({ where: { concept: { materialId: { in: materials } } }, select: { id: true } })).map(q => q.id);
  await elearningDb.revisionQuestionGovernance.deleteMany({ where: { questionId: { in: questionIds } } });
  await elearningDb.revisionQuestionEmbedding.deleteMany({ where: { questionId: { in: questionIds } } });
  await elearningDb.revisionQuestion.updateMany({ where: { id: { in: questionIds } }, data: { variantOfId: null } });
  await elearningDb.revisionQuestion.deleteMany({ where: { id: { in: questionIds } } });
  await elearningDb.learningHintEvent.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.learningCoverage.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.learningMastery.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionLearningContext.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.learningSnapshot.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.learningLessonAction.deleteMany({ where: { id: { in: actionIds } } });
  await elearningDb.learningLessonRun.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.learningPlanConcept.deleteMany({ where: { planId: { in: planIds } } });
  await elearningDb.learningPlan.deleteMany({ where: { id: { in: planIds } } });
  await elearningDb.learningMaterialVersion.deleteMany({ where: { materialId: { in: materials } } });
  const eventIds = (await elearningDb.revisionTeachingEvent.findMany({ where: { studentId: { in: students } }, select: { id: true } })).map(e => e.id);
  await elearningDb.revisionWebhookIdempotency.deleteMany({ where: { teachingEventId: { in: eventIds } } });
  await elearningDb.revisionAdminAlert.deleteMany({ where: { correlationId: { in: eventIds } } });
  await elearningDb.revisionGenerationJob.deleteMany({ where: { teachingEvent: { studentId: { in: students } } } });
  await elearningDb.revisionTeachingEvent.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionPracticeAttempt.deleteMany({ where: { studentId: { in: students } } });
  await elearningDb.revisionConcept.deleteMany({ where: { materialId: { in: materials } } });
  await elearningDb.revisionConceptAnalysisJob.deleteMany({ where: { materialId: { in: materials } } });
  await elearningDb.courseMaterial.deleteMany({ where: { id: { in: materials } } });
  await elearningDb.aiCallLog.deleteMany({ where: { OR: [{ studentId: { in: students } }, { courseId: { in: offerings } }] } });
  await prisma.user.deleteMany({ where: { id: { in: students } } });
  students.length = 0; materials.length = 0; offerings.length = 0;
  for (const flag of ["AI_V2_ENABLED", "AI_INGEST_PIPELINE_ENABLED", "HINTS_ENABLED", "SNAPSHOT_ENABLED", "REVISION_PIPELINE_ENABLED", "REVISIONS_UI_ENABLED", "ORCHESTRATOR_MODE"]) delete process.env[flag];
});
after(async () => { await elearningDb.$disconnect(); await prisma.$disconnect(); });
async function fixture() {
  const scenario = await courseScenario(); ctx = scenario.ctx;
  school = { institutionId: scenario.institutionId, db: scopeAcademicDatabase(scenario.institutionId) };
  students.push(scenario.studentId); offerings.push(scenario.offering.id);
  // The scenario's student is already a verified member of its school, like every real student.
  const material = await elearningDb.courseMaterial.create({ data: { courseOfferingId: scenario.offering.id, uploadedByFacultyUserId: scenario.lecturerId, title: "Foundations", type: "NOTES", startWeek: 1, endWeek: 3, fileName: "notes.pdf", mimeType: "application/pdf", fileSize: 1234, storageBucket: "test", storagePath: randomUUID(), aiIngestStatus: "INGESTED" } });
  materials.push(material.id); docId = material.id; mode = "ok"; decisionAction = "RECAP"; signals = []; fetches.length = 0;
  Object.assign(process.env, { AI_V2_ENABLED: "true", AI_INGEST_PIPELINE_ENABLED: "true", HINTS_ENABLED: "true", SNAPSHOT_ENABLED: "true", REVISION_PIPELINE_ENABLED: "true", ORCHESTRATOR_MODE: "active", CONCEPT_EXPLAINER_API_URL: "https://learning.example.test", AI_SERVICE_API_KEY: "test-service-key" });
  globalThis.fetch = async (url, init) => {
    const path = new URL(String(url)).pathname; fetches.push(path);
    assert.equal(new URL(String(url)).hostname, "learning.example.test");
    const b = JSON.parse(String(init?.body)); lastConcept = b.concept_id;
    if (mode === "timeout" && path === "/explain") throw new DOMException("Timed out", "TimeoutError");
    if (path === "/analyse-material") return Response.json({ document_id: docId, chunks_analysed: 2, lesson_plan: { document_id: docId, notes: null, missing_prerequisites: [], sections: [{ section_id: "s", title: "Basics", concept_ids: ["b", "a"] }], concepts: ["a", "b"].map(id => ({ concept_id: id, title: `Concept ${id}`, description: `Description ${id}`, learning_objective: `Understand ${id}`, difficulty: "introductory", prerequisite_concept_ids: id === "b" ? ["a"] : [], source_chunk_ids: ["chunk1"] })) } });
    if (path === "/explain") return Response.json({ answer: "A verified explanation.", sources: mode === "ungrounded" ? [{ title: "Attachment", attachment_id: "student-file", source_type: "attachment" }] : [{ title: "Lecture notes", document_id: docId, source_type: "course_material" }], retrieval_info: {} });
    if (path === "/generate-practice") return Response.json({ concept_id: b.concept_id, needs_review: false, questions: [{ question_id: "q", concept_id: b.concept_id, question_text: "Explain the concept.", question_type: "short_answer", expected_answer: "PRIVATE_EXPECTED_ANSWER", explanation: "PRIVATE_ANSWER_EXPLANATION", evaluation_criteria: ["Explain accurately"], difficulty: "medium" }] });
    if (path === "/generate-hint") return Response.json({ level_given: b.target_level, hint_type: "L1_METACOGNITIVE", hint_content: "Think about the definition.", rationale: "PRIVATE_HINT_RATIONALE", needs_review: false });
    if (path === "/evaluate-practice") return Response.json({ concept_id: b.concept_id, answer_correct: mode !== "wrong", reasoning_quality: "strong", evidence_strength: "independent", needs_review: mode === "review", recommended_next_step: "progress", answer_feedback: "Correct.", reasoning_feedback: "Good reasoning.", misconceptions: [] });
    if (path === "/next-action") return Response.json({ request_id: b.request_id, status: "ok", decision: { action: decisionAction, target_concept_id: mode === "foreign" ? "foreign-concept" : decisionAction === "ADVANCE_TO_NEXT_CONCEPT" ? b.current.next_concepts[0].concept_id : b.current.concept.concept_id, params: {}, reason_code: "REVIEW", rationale: "Use the next permitted learning activity.", confidence: 0.1 }, signals, usage: { model_calls: 1 } });
    throw new Error(`Unexpected provider call ${path}`);
  };
  const input = { courseId: scenario.course.id, documentId: material.id, weekNumber: 1 };
  assert.equal((await lessons.startLesson(school, scenario.studentId, input)).status, "PREPARING");
  const job = await elearningDb.revisionConceptAnalysisJob.findUniqueOrThrow({ where: { materialId: material.id } });
  const claimed = await elearningDb.revisionConceptAnalysisJob.update({ where: { id: job.id }, data: { status: "PROCESSING", claimToken: randomUUID(), leaseUntil: new Date(Date.now() + 120000) } });
  await revisionWorker.processConceptAnalysis(claimed);
  const ready = await lessons.startLesson(school, scenario.studentId, input);
  assert.equal(ready.status, "READY");
  return { ...scenario, material, runId: ready.run!.id };
}
async function execute(studentId: string, runId: string, command: string, extra: Record<string, unknown> = {}) {
  const requestId = randomUUID();
  const queued = await lessons.queueLessonCommand(school, studentId, runId, { command, requestId, ...extra });
  const claimed = await worker.claimLessonAction(studentId); assert.equal(claimed?.id, queued.actionId);
  await worker.processLessonAction(claimed!);
  return elearningDb.learningLessonAction.findUniqueOrThrow({ where: { id: queued.actionId } });
}
test("lesson walkthrough: canonical plan, delivered coverage, private practice/hints, backend mastery, revision replay and snapshot", async () => {
  const f = await fixture();
  let view = await lessons.lessonView(school, f.studentId, f.runId);
  assert.equal(view.concepts[0].title, "Concept a"); assert.notEqual(view.concepts[0].id, "a");
  assert.equal(view.allowedActions.includes("GENERATE_PRACTICE"), false);
  await assert.rejects(lessons.queueLessonCommand(school, f.studentId, f.runId, { command: "practice", requestId: randomUUID() }));
  await assert.rejects(lessons.lessonView(school, "other-student", f.runId));
  const explanation = await execute(f.studentId, f.runId, "explain");
  assert.equal(explanation.status, "COMPLETED");
  assert.equal(await elearningDb.learningCoverage.count({ where: { studentId: f.studentId } }), 0);
  await Promise.all([1, 2].map(() => lessons.acknowledgeDelivery(school, f.studentId, f.runId, explanation.id)));
  assert.equal(await elearningDb.learningCoverage.count({ where: { studentId: f.studentId } }), 1);
  await execute(f.studentId, f.runId, "practice");
  view = await lessons.lessonView(school, f.studentId, f.runId);
  assert.equal(view.activeQuestion?.text, "Explain the concept.");
  assert.equal(JSON.stringify(view).includes("PRIVATE_"), false);
  await assert.rejects(lessons.queueLessonCommand(school, f.studentId, f.runId, { command: "hint", requestId: randomUUID() }));
  const hint = await execute(f.studentId, f.runId, "hint", { answer: "My draft" }); assert.equal(hint.status, "COMPLETED");
  assert.equal(JSON.stringify(await lessons.lessonView(school, f.studentId, f.runId)).includes("PRIVATE_HINT_RATIONALE"), false);
  const assisted = await execute(f.studentId, f.runId, "answer", { answer: "My answer", reasoning: "My reasoning" });
  assert.equal(assisted.status, "COMPLETED");
  const first = await elearningDb.learningEvaluation.findUniqueOrThrow({ where: { actionId: assisted.id } });
  assert.equal((first.evidence as Record<string, unknown>).assistance, "light");
  assert.equal(await elearningDb.revisionTeachingEvent.count({ where: { studentId: f.studentId } }), 0);
  assert.equal((await revision.queueEligibleLearningRevision(school, f.studentId, f.runId)).queued, 0);
  await execute(f.studentId, f.runId, "practice");
  const independent = await execute(f.studentId, f.runId, "answer", { answer: "Independent answer", reasoning: "Independent reasoning" });
  assert.equal(independent.status, "COMPLETED");
  assert.equal((await revision.queueEligibleLearningRevision(school, f.studentId, f.runId)).queued, 1);
  assert.equal((await revision.queueEligibleLearningRevision(school, f.studentId, f.runId)).queued, 0);
  assert.equal(await elearningDb.revisionGenerationJob.count({ where: { teachingEvent: { studentId: f.studentId } } }), 1);
  signals = ["CONCEPT_READY_FOR_REVISION"];
  const recap = await execute(f.studentId, f.runId, "next");
  assert.equal(recap.action, "RECAP"); assert.equal(lastConcept, view.currentConceptId);
  const logged = await elearningDb.orchestratorDecision.findUniqueOrThrow({ where: { actionId: recap.id } });
  assert.equal(logged.executedAction, "RECAP"); assert.equal(logged.fallbackUsed, false);
  await snapshots.refreshLearningSnapshots();
  const snapshot = await snapshots.preparedLearningSnapshot(school, f.studentId, f.offering.id);
  assert.equal(snapshot.stale, false); assert.ok(Buffer.byteLength(JSON.stringify(snapshot)) <= 8192);
  assert.equal(JSON.stringify(snapshot).includes("PRIVATE_"), false); assert.equal(JSON.stringify(snapshot).includes("Independent answer"), false);
  const flags = await elearningDb.$queryRaw<Array<{ relrowsecurity: boolean }>>`SELECT relrowsecurity FROM pg_class WHERE oid = '"LearningEvaluation"'::regclass`;
  assert.equal(flags[0].relrowsecurity, true);
  await elearningDb.courseMaterial.update({ where: { id: f.material.id }, data: { fileSize: 1235 } });
  await assert.rejects(lessons.lessonView(school, f.studentId, f.runId), /material changed/i);
});
test("shadow recommendations do not execute and failed/ungrounded output never creates coverage", async () => {
  const f = await fixture(); process.env.ORCHESTRATOR_MODE = "shadow";
  const shadow = await execute(f.studentId, f.runId, "next");
  assert.equal((shadow.result as Record<string, unknown>).shadow, true);
  assert.equal(fetches.filter(p => p === "/explain").length, 0);
  assert.equal((await elearningDb.orchestratorDecision.findUniqueOrThrow({ where: { actionId: shadow.id } })).executedAction, null);
  mode = "ungrounded";
  const rejected = await execute(f.studentId, f.runId, "explain"); assert.equal(rejected.status, "FAILED");
  assert.equal(await elearningDb.learningCoverage.count({ where: { studentId: f.studentId } }), 0);
  mode = "timeout";
  const uncertain = await execute(f.studentId, f.runId, "explain"); assert.equal(uncertain.status, "UNCERTAIN");
  assert.equal(await elearningDb.learningCoverage.count({ where: { studentId: f.studentId } }), 0);
});
test("degraded evaluation is review-only and never promotes coverage or mastery", async () => {
  const f = await fixture(); const explanation = await execute(f.studentId, f.runId, "explain");
  await lessons.acknowledgeDelivery(school, f.studentId, f.runId, explanation.id); await execute(f.studentId, f.runId, "practice");
  mode = "review"; const review = await execute(f.studentId, f.runId, "answer", { answer: "Attempt", reasoning: "Reasoning" });
  assert.equal(review.status, "COMPLETED");
  assert.equal(await elearningDb.learningEvaluation.count({ where: { studentId: f.studentId } }), 0);
  assert.equal((await lessons.lessonView(school, f.studentId, f.runId)).status, "PAUSED");
  assert.equal(await elearningDb.revisionTeachingEvent.count({ where: { studentId: f.studentId } }), 0);
});

test("guard degradation preserves upstream accounting; advancing queues a fresh undelivered explanation", async () => {
  const f = await fixture(); mode = "foreign";
  const guarded = await execute(f.studentId, f.runId, "next");
  assert.equal(guarded.action, "EXPLAIN_CONCEPT");
  const log = await elearningDb.orchestratorDecision.findUniqueOrThrow({ where: { actionId: guarded.id } });
  assert.equal(log.status, "degraded"); assert.equal(log.guardReason, "target_not_reachable"); assert.equal(log.fallbackUsed, true); assert.equal(log.decision, null);
  const upstream = await elearningDb.aiCallLog.findUniqueOrThrow({ where: { requestId: log.requestId } }); assert.equal(upstream.modelCalls, 1);
  await lessons.acknowledgeDelivery(school, f.studentId, f.runId, guarded.id);
  mode = "ok"; await execute(f.studentId, f.runId, "practice"); await execute(f.studentId, f.runId, "answer", { answer: "Answer", reasoning: "Reasoning" });
  decisionAction = "ADVANCE_TO_NEXT_CONCEPT";
  const advance = await execute(f.studentId, f.runId, "next"); assert.equal(advance.status, "COMPLETED");
  let view = await lessons.lessonView(school, f.studentId, f.runId); assert.equal(view.busy, true); assert.equal(view.concepts[1].coverage, "NOT_EXPLAINED");
  const followup = await worker.claimLessonAction(f.studentId); assert.equal(followup?.action, "EXPLAIN_CONCEPT");
  await worker.processLessonAction(followup!); await lessons.acknowledgeDelivery(school, f.studentId, f.runId, followup!.id);
  await execute(f.studentId, f.runId, "practice"); await execute(f.studentId, f.runId, "answer", { answer: "Second answer", reasoning: "Second reasoning" });
  decisionAction = "COMPLETE_LESSON";
  const complete = await execute(f.studentId, f.runId, "next"); assert.equal(complete.status, "COMPLETED");
  view = await lessons.lessonView(school, f.studentId, f.runId); assert.equal(view.status, "COMPLETED");
  await assert.rejects(lessons.queueLessonCommand(school, f.studentId, f.runId, { command: "practice", requestId: randomUUID() }), /lesson is complete/i);
});

test("revision delivery reuses the existing bank/card and Course/Random reviews keep retention separate from mastery", async () => {
  const f = await fixture();
  const explanation = await execute(f.studentId, f.runId, "explain"); await lessons.acknowledgeDelivery(school, f.studentId, f.runId, explanation.id);
  await execute(f.studentId, f.runId, "practice"); await execute(f.studentId, f.runId, "answer", { answer: "Independent", reasoning: "Clear reasoning" });
  await revision.queueEligibleLearningRevision(school, f.studentId, f.runId);
  const event = await elearningDb.revisionTeachingEvent.findFirstOrThrow({ where: { studentId: f.studentId } });
  const processing = await import("@/services/e-learning/revision-questions/processing");
  const idempotency = await import("@/services/e-learning/revision-questions/idempotency");
  const source = event.context as Record<string, string>;
  const rawContext = Object.fromEntries(["subject", "curriculum", "level", "topic", "concept_id", "concept_title", "language"].map(key => [key, source[key]]));
  const payload = { event_id: randomUUID(), teaching_event_id: event.id, student_id: f.studentId, occurred_at: event.passedAt.toISOString(), context: rawContext, taught_summary: event.taughtSummary, questions: [{ client_ref: "q1", type: "short_answer", stem: "Explain the foundation.", correct_answer: "The defining idea", explanation: "Apply the definition.", difficulty_estimate: 0.4, bloom_level: "understand", tags: [] }] } as unknown as import("@/services/e-learning/revision-questions/contract").RevisionPayload;
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (new URL(String(url)).pathname !== "/generate-revision-questions") return previousFetch(url, init);
    const body = JSON.parse(String(init?.body)); assert.equal(body.concept_id, event.conceptId); assert.equal(body.max_questions, 1);
    const trusted = await processing.validateTeachingDelivery(school, payload);
    const claim = await idempotency.reserveRevisionDelivery(school, `teach_${event.id}`, "a".repeat(64), event.id, payload.event_id);
    assert.equal(claim.kind, "claimed"); if (claim.kind !== "claimed") throw new Error("Unexpected replay");
    const prepared = await processing.prepareRevisionBatch(school, payload, trusted, {
      embed: async texts => texts.map(() => [1, ...Array(1535).fill(0)]), judge: async pairs => new Map(pairs.map(pair => [pair.id, "different" as const])),
    });
    const response = JSON.parse(await processing.persistRevisionBatch(school, payload, trusted, claim.claim, prepared));
    return Response.json({ teaching_event_id: event.id, generated_count: 1, webhook_attempted: true, webhook_status: "processed", needs_review: false, webhook_results: response.results });
  };
  const claimed = await revisionWorker.claimRevisionWork(); assert.equal(claimed?.type, "generation");
  if (claimed?.type !== "generation") throw new Error("No generation claim");
  await revisionWorker.processRevisionGeneration(claimed.job);
  assert.equal((await elearningDb.revisionGenerationJob.findUniqueOrThrow({ where: { teachingEventId: event.id } })).status, "COMPLETED");
  assert.equal(await elearningDb.revisionStudentCard.count({ where: { studentId: f.studentId } }), 1);
  process.env.REVISIONS_UI_ENABLED = "true";
  const studentsService = await import("@/services/e-learning/revision-questions/students");
  for (const [reviewMode, correct, rating] of [["COURSE", true, 1], ["RANDOM", false, 4]] as const) {
    const card = await elearningDb.revisionStudentCard.findFirstOrThrow({ where: { studentId: f.studentId } });
    const session = await elearningDb.revisionSession.create({ data: { studentId: f.studentId, requestKey: randomUUID(), requestHash: "test", mode: reviewMode, offeringId: reviewMode === "COURSE" ? f.offering.id : null } });
    const item = await elearningDb.revisionSessionItem.create({ data: { sessionId: session.id, position: 0, questionId: card.questionId, coverageEventId: event.id, cardId: card.id, cardVersion: card.version, introduction: false } });
    mode = correct ? "ok" : "wrong";
    const workspaceService = await import("@/services/e-learning/revision-questions/workspace");
    await workspaceService.answerRevisionItem(school, f.studentId, { itemId: item.id, answer: "Student answer", reasoning: "Student reasoning" });
    assert.equal(lastConcept, event.conceptId);
    await studentsService.reviewRevisionCard(school, f.studentId, { cardId: card.id, requestId: randomUUID(), rating, version: card.version, sessionItemId: item.id });
    const mastery = await elearningDb.learningMastery.findFirstOrThrow({ where: { studentId: f.studentId, conceptId: event.conceptId } });
    assert.equal(mastery.status, correct ? "STRONG" : "NEEDS_REINFORCEMENT");
    assert.equal(await elearningDb.revisionStudentCard.count({ where: { studentId: f.studentId, questionId: card.questionId } }), 1);
  }
  const followup = await lessons.queueLessonCommand(school, f.studentId, f.runId, { command: "next", requestId: randomUUID() });
  assert.equal((await elearningDb.learningLessonAction.findUniqueOrThrow({ where: { id: followup.actionId } })).trigger, "REVISION_REVIEW_COMPLETED");
  await elearningDb.revisionWebhookIdempotency.deleteMany({ where: { teachingEventId: event.id } });
});

test("flag rollback parks owned analysis jobs and makes no provider request", async () => {
  const f = await fixture();
  const job = await elearningDb.revisionConceptAnalysisJob.update({ where: { materialId: f.material.id }, data: { status: "PENDING" } });
  assert.equal(job.learningV2, true);
  const before = fetches.length; process.env.AI_V2_ENABLED = "false";
  assert.equal(await revisionWorker.claimRevisionWork({ learningOnly: true, analysisOnly: true }), null);
  const parked = await elearningDb.revisionConceptAnalysisJob.findUniqueOrThrow({ where: { id: job.id } });
  assert.equal(parked.status, "PENDING"); assert.equal(parked.claimToken, null); assert.equal(fetches.length, before);
});

test("concurrent start requests share one run and never copy another student's coverage", async () => {
  const f = await fixture(), other = await f.makeStudent("APPROVED"); students.push(other);
  // makeStudent gives the second student a verified account in the school, as the first.
  const input = { courseId: f.course.id, documentId: f.material.id, weekNumber: 1 };
  const responses = await Promise.all(Array.from({ length: 5 }, () => lessons.startLesson(school, other, input)));
  assert.equal(new Set(responses.map(r => r.run!.id)).size, 1);
  assert.equal(await elearningDb.learningLessonRun.count({ where: { studentId: other } }), 1);
  assert.equal(responses.every(r => r.run!.concepts.every(c => c.coverage === "NOT_EXPLAINED")), true);
  assert.equal(await elearningDb.learningMaterialVersion.count({ where: { materialId: f.material.id } }), 1);
});
