import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { elearningBaseClient, elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { scopeAcademicDatabase, academicDatabaseForUser } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";

const tag = testTag(), aId = `academic-a-${tag}`, bId = `academic-b-${tag}`;
const a = scopeAcademicDatabase(aId), b = scopeAcademicDatabase(bId);
let courseA: string, courseB: string, departmentA: string, departmentB: string;
before(async () => {
  for (const institutionId of [aId, bId]) await elearningDb.academicWorkspace.create({ data: { institutionId } });
  for (const [db, label] of [[a, "A"], [b, "B"]] as const) {
    const college = await db.college.create({ data: { name: `${label}-${tag}`, code: `${label}-${tag}`, departments: { create: [{ name: `${label}-${tag}`, code: `D${label}-${tag}` }] } }, include: { departments: true } });
    const course = await db.course.create({ data: { code: `${label} ${tag}`, title: `${label} private`, creditUnits: 3, departmentId: college.departments[0].id } });
    if (label === "A") { departmentA = college.departments[0].id; courseA = course.id; } else { departmentB = college.departments[0].id; courseB = course.id; }
  }
});
after(async () => {
  await removeTestData(tag);
  await Promise.all([elearningDb.$disconnect(), prisma.$disconnect()]);
});
it("isolates direct IDs, relational searches, lists, aggregates and counts for two institutions", async () => {
  assert.equal(await a.course.findUnique({ where: { id: courseB } }), null);
  assert.equal(await b.course.findUnique({ where: { id: courseA } }), null);
  const courses = await a.course.findMany({ where: { OR: [{ id: courseA }, { id: courseB }] }, include: { department: { include: { college: true } } } });
  assert.equal(courses.length, 1); assert.equal(courses[0].institutionId, aId);
  assert.equal(courses[0].department?.institutionId, aId);
  assert.equal(await a.course.count(), 1);
  assert.equal((await a.course.aggregate({ _count: true }))._count, 1);
  assert.equal((await a.department.findMany({ where: { courses: { some: { id: courseB } } } })).length, 0);
});
const notFound = { status: 404 };
it("prevents ID manipulation and cross-institution nested connect and scalar foreign-key writes, as not found", async () => {
  await assert.rejects(a.course.update({ where: { id: courseB }, data: { title: "stolen" } }), notFound);
  await assert.rejects(a.course.delete({ where: { id: courseB } }), notFound);
  await assert.rejects(a.course.findUniqueOrThrow({ where: { id: courseB } }), notFound);
  await assert.rejects(a.course.update({ where: { id: courseA }, data: { department: { connect: { id: departmentB } } } }), notFound);
  await assert.rejects(a.course.update({ where: { id: courseA }, data: { departmentId: departmentB } }), notFound);
  await assert.rejects(a.course.create({ data: { institutionId: bId, code: `X ${tag}`, title: "Named B", creditUnits: 1 } }), notFound);
  assert.equal((await b.course.findUniqueOrThrow({ where: { id: courseB } })).title, "B private");
});
it("scopes bulk mutations and nested relation updates without modifying the other institution", async () => {
  const result = await a.course.updateMany({ data: { description: "Only A" } }); assert.equal(result.count, 1);
  assert.equal((await b.course.findUniqueOrThrow({ where: { id: courseB } })).description, null);
  await a.department.update({ where: { id: departmentA }, data: { courses: { updateMany: { where: {}, data: { title: "A updated" } } } } });
  assert.equal((await a.course.findUniqueOrThrow({ where: { id: courseA } })).title, "A updated");
  assert.equal((await a.course.deleteMany({ where: { id: courseB } })).count, 0);
});
it("retains tenant enforcement inside callback and batch transactions and refuses raw SQL", async () => {
  await a.$transaction(async tx => { assert.equal(await tx.course.findUnique({ where: { id: courseB } }), null); await tx.course.updateMany({ data: { description: "A transaction" } }); });
  const counts = await a.$transaction([a.course.count(), a.department.count()]); assert.deepEqual(counts, [1, 1]);
  await assert.rejects(a.$queryRaw`SELECT * FROM "Course"`);
  await assert.rejects(a.$transaction(async tx => tx.$executeRaw`UPDATE "Course" SET "title" = 'unsafe'`));
  // Raw SQL that filters on the same school runs, and sees only that school's rows.
  const rows = await a.$transaction(async tx => tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Course" WHERE "id" IN (${courseA}, ${courseB}) AND "institutionId" = ${aId} FOR UPDATE`);
  assert.deepEqual(rows.map(r => r.id), [courseA]);
  await assert.rejects(a.$queryRaw`SELECT "id" FROM "Course" WHERE "institutionId" = ${bId}`);
});
it("scopes AI records to the school, and shared references can't expose private records", async () => {
  // AI models are part of each school's client since phase 2 step 5.
  const logA = await a.aiCallLog.create({ data: { requestId: `scope-a-${tag}`, operation: "test", requestHash: "x", courseId: courseA } });
  const logB = await b.aiCallLog.create({ data: { requestId: `scope-b-${tag}`, operation: "test", requestHash: "x", courseId: courseB } });
  assert.equal(logA.institutionId, aId);
  assert.deepEqual((await a.aiCallLog.findMany({ where: { requestId: { contains: tag } } })).map((log) => log.id), [logA.id]);
  assert.equal(await a.aiCallLog.findUnique({ where: { id: logB.id } }), null);
  await assert.rejects(a.aiCallLog.update({ where: { id: logB.id }, data: { status: "stolen" } }), notFound);
  // An AI record that points at another school's course is refused as not found.
  await assert.rejects(a.aiCallLog.create({ data: { requestId: `scope-x-${tag}`, operation: "test", requestHash: "x", courseId: courseB } }), notFound);
  assert.ok(Array.isArray(await a.courseMaterial.findMany({ include: { revisionConcepts: true } })));
  await assert.rejects(a.cCMASProgramme.findMany({ include: { linkedProgrammes: true } }));
  await assert.rejects(a.cCMASDocument.deleteMany());
  assert.ok(Array.isArray(await a.cCMASDocument.findMany()));
});
it("keeps a third school's rows invisible, refuses rows with no school, and never uses mutable process-global tenant state", async () => {
  const cId = `academic-c-${tag}`;
  await elearningDb.academicWorkspace.create({ data: { institutionId: cId } });
  const other = await scopeAcademicDatabase(cId).course.create({ data: { code: `C ${tag}`, title: "C private", creditUnits: 1 } });
  assert.equal(await a.course.findUnique({ where: { id: other.id } }), null);
  // Since phase 2 step 4 the database refuses a row with no school, even from the plain client (no ownership guard).
  await assert.rejects(elearningBaseClient.course.create({ data: { code: `UNOWNED ${tag}`, title: "No school", creditUnits: 1 } }), { code: "P2011" });
  const pairs = await Promise.all(Array.from({ length: 8 }, async (_, i) => (i % 2 ? a : b).course.findMany()));
  pairs.forEach((rows, i) => assert.ok(rows.every(row => row.institutionId === (i % 2 ? aId : bId))));
});
it("requires current verified membership and explicit workspace readiness before creating an authenticated scoped client", async () => {
  await createTestInstitution(tag, "A", { id: aId, elearningEnabled: true });
  const user = await prisma.user.create({ data: { firstName: "Synthetic", lastName: "Academic", email: `academic-${tag}@${testDomain("university-a", tag)}`, password: "unused", role: "dapu", institutionMembership: { create: { institutionId: aId, requestedRole: "dapu", emailVerifiedAt: new Date() } } } });
  await assert.rejects(academicDatabaseForUser(user.id, "dapu"));
  await elearningDb.academicWorkspace.update({ where: { institutionId: aId }, data: { isReady: true } });
  const client = await academicDatabaseForUser(user.id, "dapu"); assert.equal(await client.course.count(), 1);
  await prisma.institution.update({ where: { id: aId }, data: { isActive: false } });
  await assert.rejects(academicDatabaseForUser(user.id, "dapu"));
  await prisma.institution.update({ where: { id: aId }, data: { isActive: true } });
  await prisma.institution.update({ where: { id: aId }, data: { elearningEnabled: false } });
  await assert.rejects(academicDatabaseForUser(user.id, "dapu"));
  await prisma.institution.update({ where: { id: aId }, data: { elearningEnabled: true } });
  await elearningDb.academicWorkspace.update({ where: { institutionId: aId }, data: { isReady: false } });
});

it("rejects unverified foreign Core identities in profile writes even without cross-database foreign keys", async () => {
  await assert.rejects(a.facultyProfile.create({ data: { userId: `foreign-user-${tag}`, departmentId: departmentA } }), notFound);
  assert.equal(await elearningDb.facultyProfile.count({ where: { userId: `foreign-user-${tag}` } }), 0);
});

it("keeps the school inside interactive and array transactions, for reads and writes", async () => {
  const created = await a.$transaction(async (tx) => {
    const course = await tx.course.create({ data: { code: `TX ${tag}`, title: "In a transaction", creditUnits: 1 } });
    assert.equal(await tx.course.findUnique({ where: { id: courseB } }), null);
    await assert.rejects(tx.course.update({ where: { id: courseB }, data: { title: "stolen" } }), notFound);
    return course;
  });
  assert.equal(created.institutionId, aId);
  const [mine, theirs] = await a.$transaction([a.course.findUnique({ where: { id: created.id } }), a.course.findUnique({ where: { id: courseB } })]);
  assert.equal(mine?.institutionId, aId);
  assert.equal(theirs, null);
  assert.equal((await b.course.findUniqueOrThrow({ where: { id: courseB } })).title, "B private");
  await a.course.delete({ where: { id: created.id } });
});

it("refuses a job with no school instead of running it unscoped", async () => {
  const { systemAcademicDatabase, JobWithoutSchoolError } = await import("@/services/e-learning/tenancy/database");
  assert.throws(() => systemAcademicDatabase(null, "revision job"), JobWithoutSchoolError);
  assert.equal(await systemAcademicDatabase(aId).course.findUnique({ where: { id: courseB } }), null);
});
