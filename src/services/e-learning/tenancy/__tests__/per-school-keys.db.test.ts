// Phase 2 step 1 (todo/phase-2-academic-separation.md): the additive patch. Per-school keys, one current session
// and semester per school, the AI models' institutionId column, and BuddyListing.institutionId.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { elearningBaseClient, elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";

const tag = testTag(), aId = `keys-a-${tag}`, bId = `keys-b-${tag}`;
const isUniqueViolation = (error: unknown) => (error as { code?: string }).code === "P2002" || /unique|23505/i.test(String((error as Error).message));

before(async () => {
  for (const institutionId of [aId, bId]) await elearningDb.academicWorkspace.create({ data: { institutionId } });
});
after(async () => {
  await elearningDb.academicSession.deleteMany({ where: { name: { contains: tag } } });
  await elearningDb.academicWorkspace.deleteMany({ where: { institutionId: { in: [aId, bId] } } });
  await removeTestData(tag);
  await Promise.all([elearningDb.$disconnect(), prisma.$disconnect()]);
});

it("allows one current session per school, and one in each of two schools", async () => {
  await elearningDb.academicSession.create({ data: { institutionId: aId, name: `A1 ${tag}`, isCurrent: true } });
  await assert.rejects(elearningDb.academicSession.create({ data: { institutionId: aId, name: `A2 ${tag}`, isCurrent: true } }), isUniqueViolation);
  await elearningDb.academicSession.create({ data: { institutionId: bId, name: `B1 ${tag}`, isCurrent: true } });
  // A session with no school can't be saved at all since step 4, even by the plain client (no ownership guard),
  // so no current session escapes the per-school index.
  await assert.rejects(elearningBaseClient.academicSession.create({ data: { name: `U1 ${tag}`, isCurrent: true } }), { code: "P2011" });
  assert.equal(await elearningDb.academicSession.count({ where: { name: { contains: tag }, isCurrent: true } }), 2);
});

it("allows one current semester per school, and one in each of two schools", async () => {
  const dates = { startDate: new Date("2027-01-01"), endDate: new Date("2027-05-01") };
  const sessionA = await elearningDb.academicSession.findFirstOrThrow({ where: { institutionId: aId, isCurrent: true } });
  const sessionB = await elearningDb.academicSession.findFirstOrThrow({ where: { institutionId: bId, isCurrent: true } });
  await elearningDb.semester.create({ data: { institutionId: aId, academicSessionId: sessionA.id, name: "First", sequence: 1, isCurrent: true, ...dates } });
  await assert.rejects(elearningDb.semester.create({ data: { institutionId: aId, academicSessionId: sessionA.id, name: "Second", sequence: 2, isCurrent: true, startDate: new Date("2027-05-02"), endDate: new Date("2027-09-01") } }), isUniqueViolation);
  await elearningDb.semester.create({ data: { institutionId: bId, academicSessionId: sessionB.id, name: "First", sequence: 1, isCurrent: true, ...dates } });
  assert.equal(await elearningDb.semester.count({ where: { academicSessionId: { in: [sessionA.id, sessionB.id] }, isCurrent: true } }), 2);
});

it("has the per-school unique indexes, and no global ones since step 6", async () => {
  const expected = [
    "AcademicSession_institutionId_name_key", "AcademicFaculty_institutionId_name_key", "AcademicFaculty_institutionId_code_key",
    "Department_institutionId_code_key", "Program_institutionId_code_key", "Course_institutionId_code_key",
    "StudentProfile_institutionId_matricNumber_key", "FacultyProfile_institutionId_staffId_key",
    "RevisionQuestion_institutionId_scopeKey_canonicalHash_key",
    "AcademicSession_one_current_per_institution", "Semester_one_current_per_institution",
  ];
  const rows = await elearningDb.$queryRaw<{ indexname: string; indexdef: string }[]>`SELECT indexname, indexdef FROM pg_indexes WHERE schemaname = 'public'`;
  const byName = new Map(rows.map(row => [row.indexname, row.indexdef]));
  for (const name of expected) assert.match(byName.get(name) ?? "", /^CREATE UNIQUE INDEX/, name);
  for (const name of ["AcademicSession_name_key", "AcademicFaculty_name_key", "AcademicFaculty_code_key", "Department_code_key",
    "Program_code_key", "Course_code_key", "StudentProfile_matricNumber_key", "FacultyProfile_staffId_key"]) assert.ok(!byName.has(name), name);
});

// Optional until phase 2 step 17, which made it required on every AI table but RevisionAdminAlert
// (an alert about a job with no school has none): prisma/elearning/patches/20261224_ai_owner_required.sql.
it("gives all 32 AI models an indexed institutionId, required on all but RevisionAdminAlert", async () => {
  const ai = [
    "AiIngestTask", "StewartAttachment", "ChatConversation", "ChatMessage", "RevisionWebhookIdempotency", "RevisionConcept",
    "RevisionConceptAnalysisJob", "RevisionPracticeAttempt", "RevisionTeachingEvent", "RevisionGenerationJob", "RevisionQuestion",
    "RevisionQuestionEmbedding", "RevisionStudentCard", "RevisionReviewLog", "RevisionQuestionProvenance", "RevisionAdminAlert",
    "RevisionQuestionGovernance", "RevisionSession", "RevisionSessionItem", "RevisionLearningContext", "AiCallLog",
    "LearningMaterialVersion", "LearningPlan", "LearningPlanConcept", "LearningLessonRun", "LearningLessonAction", "LearningCoverage",
    "LearningMastery", "LearningEvaluation", "LearningHintEvent", "LearningSnapshot", "OrchestratorDecision",
  ];
  const columns = await elearningDb.$queryRaw<{ table_name: string; is_nullable: string }[]>`
    SELECT table_name, is_nullable FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'institutionId'`;
  const indexes = await elearningDb.$queryRaw<{ indexname: string }[]>`SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`;
  const indexNames = new Set(indexes.map(row => row.indexname));
  for (const table of ai) {
    assert.equal(columns.find(column => column.table_name === table)?.is_nullable, table === "RevisionAdminAlert" ? "YES" : "NO", table);
    assert.ok(indexNames.has(`${table}_institutionId_idx`), table);
  }
});

it("a Buddy listing carries its creator's school, and can't be saved without one", async () => {
  const institution = await createTestInstitution(tag, "A");
  const user = await prisma.user.create({ data: { firstName: "Synthetic", lastName: "Buddy", email: `buddy-${tag}@${testDomain("university-a", tag)}`, password: "unused", role: "student" } });
  const listing = { creatorId: user.id, kind: "GROUP" as const, title: "Study group", description: "Synthetic", privateDetails: "Synthetic" };
  const owned = await prisma.buddyListing.create({ data: { ...listing, institutionId: institution.id } });
  assert.equal(owned.institutionId, institution.id);
  // Required since phase 2 step 17.
  await assert.rejects(prisma.buddyListing.create({ data: listing as never }));
  assert.equal(await prisma.buddyListing.count({ where: { creatorId: user.id } }), 1);
  // A school with listings can't be deleted out from under them.
  await assert.rejects(prisma.institution.delete({ where: { id: institution.id } }));
  await prisma.buddyListing.deleteMany({ where: { creatorId: user.id } });
});

// Phase 2 step 17: AI records need their school; admin alerts may still have none.
it("refuses an AI record saved without a school, even around the guard, but not an admin alert", async () => {
  await assert.rejects(elearningBaseClient.aiCallLog.create({ data: { requestId: `no-school-${tag}`, operation: "test", requestHash: "x" }, select: { id: true } }), /needs its school|institutionId|null/i);
  const alert = await elearningBaseClient.revisionAdminAlert.create({ data: { dedupeKey: `no-school-${tag}`, category: "TEST", correlationId: tag }, select: { id: true } });
  await elearningBaseClient.revisionAdminAlert.delete({ where: { id: alert.id } });
});
