import "../helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { scopeAcademicDatabase, academicDatabaseForUser } from "@/services/e-learning/tenancy/database";
import { backfillAcademicOwnership, parseOwnershipManifest } from "../../services/e-learning/backfill.service";

const tag = randomUUID().slice(0, 8), aId = `academic-a-${tag}`, bId = `academic-b-${tag}`;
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
after(async () => { await Promise.all([elearningDb.$disconnect(), prisma.$disconnect()]); });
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
it("prevents ID manipulation and cross-institution nested connect and scalar foreign-key writes", async () => {
  await assert.rejects(a.course.update({ where: { id: courseB }, data: { title: "stolen" } }));
  await assert.rejects(a.course.update({ where: { id: courseA }, data: { department: { connect: { id: departmentB } } } }));
  await assert.rejects(a.course.update({ where: { id: courseA }, data: { departmentId: departmentB } }));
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
});
it("cannot expose AI data or reverse private relations through shared reference queries", async () => {
  await assert.rejects(a.aiCallLog.findMany());
  await assert.rejects(a.courseMaterial.findMany({ include: { revisionConcepts: true } }));
  await assert.rejects(a.cCMASProgramme.findMany({ include: { linkedProgrammes: true } }));
  await assert.rejects(a.cCMASDocument.deleteMany());
  assert.ok(Array.isArray(await a.cCMASDocument.findMany()));
});
it("keeps unassigned legacy rows invisible and never uses mutable process-global tenant state", async () => {
  const unowned = await elearningDb.course.create({ data: { code: `UNOWNED ${tag}`, title: "Pending ownership review", creditUnits: 1 } });
  assert.equal(await a.course.findUnique({ where: { id: unowned.id } }), null);
  const pairs = await Promise.all(Array.from({ length: 8 }, async (_, i) => (i % 2 ? a : b).course.findMany()));
  pairs.forEach((rows, i) => assert.ok(rows.every(row => row.institutionId === (i % 2 ? aId : bId))));
});
it("requires current verified membership and explicit workspace readiness before creating an authenticated scoped client", async () => {
  await prisma.institution.create({ data: { id: aId, name: `Synthetic ${tag}`, identityKey: `TEST:${tag}`, slug: `test-${tag}`, country: "Nigeria", countryCode: "NG", defaultDomain: "example.test", discoveredDomains: [], isApproved: true } });
  const user = await prisma.user.create({ data: { firstName: "Synthetic", lastName: "Academic", email: `academic-${tag}@example.test`, password: "unused", role: "dapu", institutionMembership: { create: { institutionId: aId, requestedRole: "dapu", emailVerifiedAt: new Date() } } } });
  await assert.rejects(academicDatabaseForUser(user.id, "dapu"));
  await elearningDb.academicWorkspace.update({ where: { institutionId: aId }, data: { isReady: true } });
  const client = await academicDatabaseForUser(user.id, "dapu"); assert.equal(await client.course.count(), 1);
  await prisma.institution.update({ where: { id: aId }, data: { isActive: false } });
  await assert.rejects(academicDatabaseForUser(user.id, "dapu"));
  await prisma.institution.update({ where: { id: aId }, data: { isActive: true } });
  await elearningDb.academicWorkspace.update({ where: { institutionId: aId }, data: { isReady: false } });
});
it("backfills a complete reviewed academic graph idempotently, preserves data and refuses incomplete/cross-owner manifests", async () => {
  const college = await elearningDb.college.create({ data: { name: `Legacy ${tag}`, code: `LEGACY-${tag}`, departments: { create: [{ name: `Legacy ${tag}`, code: `LEGACYD-${tag}` }] } }, include: { departments: true } });
  const department = college.departments[0];
  const manifest = parseOwnershipManifest({ institutionId: aId, records: { College: [{ id: college.id }], Department: [{ id: department.id }] } });
  const incomplete = parseOwnershipManifest({ institutionId: aId, records: { College: [{ id: college.id }] } });
  await assert.rejects(backfillAcademicOwnership(incomplete), /dependent records/);
  const plan = await backfillAcademicOwnership(manifest); assert.equal(plan.reviewedRecords, 2);
  assert.equal((await elearningDb.college.findUniqueOrThrow({ where: { id: college.id } })).institutionId, null);
  await backfillAcademicOwnership(manifest, true); await backfillAcademicOwnership(manifest, true);
  const stored = await a.college.findUniqueOrThrow({ where: { id: college.id }, include: { departments: true } });
  assert.equal(stored.name, college.name); assert.equal(stored.departments[0].institutionId, aId);
  await assert.rejects(backfillAcademicOwnership({ ...manifest, institutionId: bId }, true), /another institution/);
  assert.equal((await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId: aId } })).isReady, false);
});

it("rejects unverified foreign Core identities in profile writes even without cross-database foreign keys", async () => {
  await assert.rejects(a.facultyProfile.create({ data: { userId: `foreign-user-${tag}`, departmentId: departmentA } }), /identities must belong/);
  assert.equal(await elearningDb.facultyProfile.count({ where: { userId: `foreign-user-${tag}` } }), 0);
});
