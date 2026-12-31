// src/services/e-learning/tenancy/__tests__/ownership-guard.db.test.ts
//
// Phase 2 step 3: every academic and AI write gets its school from its parents or the verified membership of the
// users it names, never from the caller alone. Two schools with the same names; each case writes through the
// guarded `elearningDb` and checks what was saved or refused.

import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { elearningBaseClient, elearningDb } from "@/lib/database/elearning";
import { MissingSchoolError } from "@/services/e-learning/tenancy/ownership-guard";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";

const tag = testTag();
const uid = () => randomUUID().slice(0, 8);
let schoolA: { id: string };
let schoolB: { id: string };
let a: Awaited<ReturnType<typeof courseScenario>>;
let b: Awaited<ReturnType<typeof courseScenario>>;

const status = (expected: number) => (error: unknown) => (error as { status?: number }).status === expected;

before(async () => {
  schoolA = await createTestInstitution(tag, "guard-a");
  schoolB = await createTestInstitution(tag, "guard-b");
  a = await courseScenario({ school: schoolA });
  b = await courseScenario({ school: schoolB });
});
after(() => removeTestData(tag));

const programmeOf = async (scenario: typeof a) => (await elearningDb.curriculumCourse.findFirstOrThrow({
  where: { courseId: scenario.course.id }, select: { curriculum: { select: { programmeId: true } } },
})).curriculum.programmeId;

it("a record and its nested creates take their parent's school", async () => {
  const college = await elearningDb.college.findFirstOrThrow({ where: { institutionId: schoolA.id } });
  const department = await elearningDb.department.create({ data: {
    collegeId: college.id, name: `Nested ${uid()}`, code: `N${uid()}`,
    programmes: { create: [{ name: `Nested programme ${uid()}`, code: `NP${uid()}` }] },
  }, include: { programmes: true } });
  assert.equal(department.institutionId, schoolA.id);
  assert.equal(department.programmes[0].institutionId, schoolA.id);
});

it("refuses a write whose parents belong to two schools, or that names another school", async () => {
  const programmeA = await programmeOf(a);
  await assert.rejects(elearningDb.curriculum.create({ data: {
    programmeId: programmeA, academicSessionId: b.ctx.session!.id, semesterId: b.ctx.semester!.id, name: "Mixed", createdByUserId: "test",
  } }), status(404));
  await assert.rejects(elearningDb.department.create({ data: {
    collegeId: (await elearningDb.college.findFirstOrThrow({ where: { institutionId: schoolA.id } })).id,
    institutionId: schoolB.id, name: `Forged ${uid()}`, code: `F${uid()}`,
  } }), status(404));
  assert.equal(await elearningDb.curriculum.count({ where: { name: "Mixed" } }), 0);
});

it("refuses a record with no school, except an alert", async () => {
  await assert.rejects(elearningDb.academicSession.create({ data: { name: `Orphan ${uid()}` } }), MissingSchoolError);
  await assert.rejects(elearningDb.college.createMany({ data: [{ institutionId: schoolA.id, name: `Fine ${uid()}`, code: `OK${uid()}` }, { name: `Orphan ${uid()}`, code: `O${uid()}` }] }), MissingSchoolError);
  const alert = await elearningDb.revisionAdminAlert.create({ data: { dedupeKey: `guard-${uid()}`, category: "test", correlationId: "test" } });
  assert.equal(alert.institutionId, null);
  await elearningBaseClient.revisionAdminAlert.delete({ where: { id: alert.id } });
});

it("finds a parent created earlier in the same transaction", async () => {
  const department = await elearningDb.$transaction(async (tx) => {
    const college = await tx.college.create({ data: { institutionId: schoolB.id, name: `In transaction ${uid()}`, code: `T${uid()}` } });
    return tx.department.create({ data: { collegeId: college.id, name: `In transaction ${uid()}`, code: `TD${uid()}` } });
  });
  assert.equal(department.institutionId, schoolB.id);
});

it("an AI record takes the school of the student's verified membership only", async () => {
  const verified = `guard-verified-${tag}-${uid()}`;
  const unverified = `guard-unverified-${tag}-${uid()}`;
  for (const [id, emailVerifiedAt] of [[verified, new Date()], [unverified, null]] as const) {
    await prisma.user.create({ data: {
      id, email: `${id}@university-guard-a-${tag}.test`, firstName: "Guard", lastName: "Test", password: "test-only", role: "student",
      institutionMembership: { create: { institutionId: schoolA.id, requestedRole: "student", emailVerifiedAt } },
    } });
  }
  const log = await elearningDb.aiCallLog.create({ data: { requestId: randomUUID(), operation: "test", requestHash: "x", studentId: verified } });
  assert.equal(log.institutionId, schoolA.id);
  await assert.rejects(elearningDb.aiCallLog.create({ data: { requestId: randomUUID(), operation: "test", requestHash: "x", studentId: unverified } }), MissingSchoolError);
  await elearningBaseClient.aiCallLog.delete({ where: { id: log.id } });
});

it("an update can repeat a record's school but never change it", async () => {
  const college = await elearningDb.college.create({ data: { institutionId: schoolA.id, name: `Stable ${uid()}`, code: `S${uid()}` } });
  await elearningDb.college.update({ where: { id: college.id }, data: { institutionId: schoolA.id, name: `Stable renamed ${uid()}` } });
  // Naming another school means two schools for one write: refused as not found, like any cross-school write.
  await assert.rejects(elearningDb.college.update({ where: { id: college.id }, data: { institutionId: schoolB.id } }), status(404));
  await assert.rejects(elearningDb.college.updateMany({ where: { id: college.id }, data: { institutionId: schoolB.id } }), status(400));
  await elearningDb.college.updateMany({ where: { institutionId: schoolA.id, id: college.id }, data: { institutionId: schoolA.id } });
  // An upsert that finds the record can't move it either.
  await assert.rejects(elearningDb.college.upsert({ where: { id: college.id }, create: { institutionId: schoolB.id, name: `x ${uid()}`, code: `X${uid()}` }, update: { name: "moved" } }), status(404));
  assert.equal((await elearningDb.college.findUniqueOrThrow({ where: { id: college.id } })).institutionId, schoolA.id);
});

it("a school without an E-Learning workspace can't save academic records", async () => {
  const bare = await createTestInstitution(tag, "guard-bare");
  await assert.rejects(elearningDb.academicSession.create({ data: { institutionId: bare.id, name: `Bare ${uid()}` } }), status(409));
});

// Until phase 2 step 17 an AI record linked only to an older AI record with no school was saved empty, for the
// ownership command to fill. Step 17 made the school required on AI records (the schema and
// 20261224_ai_owner_required.sql), so such a record can't exist and an AI record with no school is refused.
it("the database refuses an AI record with no school, even from the plain client", async () => {
  await assert.rejects(elearningBaseClient.chatConversation.create({ data: {
    userId: `guard-legacy-${tag}`, clientKey: uid(), title: "Legacy", courseId: `gone-${uid()}`, offeringId: `gone-${uid()}`, courseCode: "GONE 101", weekNumber: 1,
  } }), { code: "P2011" });
  assert.equal(await elearningBaseClient.chatConversation.count({ where: { userId: `guard-legacy-${tag}` } }), 0);
});

it("the database refuses an academic record with no school, even from the plain client", async () => {
  await assert.rejects(elearningBaseClient.college.create({ data: { name: `No school ${uid()}`, code: `NS${uid()}` } }), { code: "P2011" });
});

it("refuses a mixed-institution bulk write without saving its valid rows", async () => {
  const department = await elearningDb.department.findFirstOrThrow({ where: { institutionId: schoolA.id } });
  const foreignProgramme = await programmeOf(b);
  const suffix = uid(), valid = `BULK GOOD ${suffix}`, invalid = `BULK BAD ${suffix}`;
  await assert.rejects(elearningDb.course.createMany({ data: [
    { code: valid, title: "Valid bulk row", creditUnits: 0, departmentId: department.id, institutionId: schoolA.id },
    { code: invalid, title: "Mixed bulk row", creditUnits: 0, departmentId: department.id, programmeId: foreignProgramme, institutionId: schoolA.id },
  ] }), status(404));
  assert.equal(await elearningDb.course.count({ where: { code: { in: [valid, invalid] } } }), 0);
});

it("preserves independent ownership for different institutions in one authorized bulk write", async () => {
  const departments = await elearningDb.department.findMany({ where: { institutionId: { in: [schoolA.id, schoolB.id] } } });
  const suffix = uid(), codes = [`BULK A ${suffix}`, `BULK B ${suffix}`];
  await elearningDb.course.createMany({ data: [schoolA.id, schoolB.id].map((id, index) => ({ code: codes[index], title: "Independent bulk course", creditUnits: 0, departmentId: departments.find(row => row.institutionId === id)!.id })) });
  const courses = await elearningDb.course.findMany({ where: { code: { in: codes } }, orderBy: { code: "asc" } });
  assert.deepEqual(courses.map(course => course.institutionId), [schoolA.id, schoolB.id]);
});
