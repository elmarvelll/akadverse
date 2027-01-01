import type { Prisma } from "@/generated/prisma-elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { getStudentEligibleCourses } from "@/services/e-learning/courses/eligible-courses.service";
import { hash, scopeKey, teachingPassed, type Evaluation } from "@/services/e-learning/revision-questions/policy";
import type { RevisionPayload } from "@/services/e-learning/revision-questions/contract";
import { RevisionWebhookError } from "@/services/e-learning/revision-questions/errors";
export const bankQuestionInclude = { governance: true, concept: { include: { material: { include: { courseOffering: { select: { curriculumCourse: { select: { courseId: true } } } } } } } } } as const;
export const workspaceEnabled = () => process.env.REVISION_WORKSPACE_ENABLED === "true" || (process.env.AI_V2_ENABLED === "true" && process.env.REVISIONS_UI_ENABLED === "true");
export function sourceSnapshot(m: { id: string; courseOfferingId: string; storagePath: string; storageBucket: string; fileSize: number; mimeType: string; startWeek: number; endWeek: number }) {
  return { materialId: m.id, offeringId: m.courseOfferingId, storagePath: m.storagePath, storageBucket: m.storageBucket, fileSize: m.fileSize, mimeType: m.mimeType, startWeek: m.startWeek, endWeek: m.endWeek };
}
export const sourceFingerprint = (m: Parameters<typeof sourceSnapshot>[0]) => hash(sourceSnapshot(m));
export async function revisionCourses(scope: AcademicScope, studentId: string) {
  const ctx = await getCurrentAcademicContext(scope);
  return ctx?.session && ctx.semester ? getStudentEligibleCourses(scope, studentId, ctx, { includeLecturerNames: false }) : [];
}
export async function coveragePool(scope: AcademicScope, studentId: string, offeringId?: string) {
  const courses = await revisionCourses(scope, studentId);
  if (offeringId && !courses.some(c => c.offeringId === offeringId)) throw new RevisionWebhookError(404, "COURSE_UNAVAILABLE", "Select one of your eligible learning courses.");
  const offerings = courses.flatMap(c => c.offeringId && (!offeringId || c.offeringId === offeringId) ? [c.offeringId] : []);
  const events = await scope.db.revisionTeachingEvent.findMany({ where: { studentId, concept: { active: true, material: { courseOfferingId: { in: offerings }, aiIngestStatus: "INGESTED" } } }, include: { concept: { include: { material: true } }, practiceAttempt: { select: { evaluation: true } } }, orderBy: { passedAt: "desc" }, take: 500 });
  const scopes = new Map<string, typeof events[number]>();
  for (const event of events) {
    if (!teachingPassed(event.practiceAttempt.evaluation as unknown as Evaluation)) continue;
    const context = event.context as Record<string, unknown>, material = event.concept.material;
    if (context._sourceFingerprint ? context._sourceFingerprint !== sourceFingerprint(material) : event.passedAt < material.updatedAt) continue;
    for (const type of ["mcq", "short_answer", "true_false"] as const) {
      const key = scopeKey(scope.institutionId, { context } as unknown as RevisionPayload, { type } as RevisionPayload["questions"][number], event.concept.conceptKey);
      if (!scopes.has(key)) scopes.set(key, event);
    }
  }
  return { courses, scopes };
}
type BankQuestion = Prisma.RevisionQuestionGetPayload<{ include: typeof bankQuestionInclude }>;
export function eligibleFromPool(pool: Awaited<ReturnType<typeof coveragePool>>, question: BankQuestion | null) {
  const coverage = question ? pool.scopes.get(question.scopeKey) : undefined;
  const course = coverage ? pool.courses.find(c => c.offeringId === coverage.concept.material.courseOfferingId) : undefined;
  if (!question || !coverage || !course || question.concept.material.courseOffering.curriculumCourse.courseId !== course.id || !question.concept.active || question.concept.material.aiIngestStatus !== "INGESTED" || question.governance?.publicationStatus !== "PUBLISHED" || question.governance.sourceFingerprint !== sourceFingerprint(question.concept.material)) throw new RevisionWebhookError(404, "QUESTION_INELIGIBLE", "This question is no longer eligible for revision.");
  return { question, coverage, course };
}
export async function eligibleBankQuestion(scope: AcademicScope, studentId: string, questionId: string, offeringId?: string) {
  const [pool, question] = await Promise.all([coveragePool(scope, studentId, offeringId), scope.db.revisionQuestion.findUnique({ where: { id: questionId }, include: bankQuestionInclude })]);
  return eligibleFromPool(pool, question);
}
