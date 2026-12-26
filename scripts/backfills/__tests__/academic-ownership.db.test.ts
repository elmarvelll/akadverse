// `npm run elearning:ownership` against the test databases (phase 2 step 2): preview, apply, rerun,
// refusal, one group at a time, and undo. Two synthetic schools; the snapshot is kept to this file's
// own records, because other test files leave unowned rows behind. Records are made with the plain
// client (no ownership guard), as they were saved before every write set a school.
//
// Academic records can't be saved without a school since phase 2 step 4, so this file undoes that patch
// for its own run (20261224_academic_owner_required.undo.sql) and applies it again at the end, which also
// checks both files work. Prisma can't read an empty required column back, so creates select only the ID.
// Since step 17 the same goes for AI records (20261224_ai_owner_required.undo.sql) and Buddy listings (the
// column's NOT NULL is dropped for the run and restored at the end).
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { elearningBaseClient as elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";
import { applyOwnership, createWorkspace, OwnershipRefused, setWorkspaceReady, previewOwnership, undoOwnership, type Include } from "../services/e-learning/ownership-db";
import { readUndoFile } from "../services/e-learning/ownership-undo-file";

const tag = testTag();
const hosts = { core: "localhost", elearning: "localhost" };
const undoDir = mkdtempSync(path.join(tmpdir(), "ownership-undo-"));
const mine = new Set<string>();
const include: Include = (_model, row) => mine.has(String(row.id));
const keep = <T extends { id: string }>(row: T) => { mine.add(row.id); return row; };
const id = { select: { id: true } } as const;

// Runs a patch file against the test E-Learning database (env.ts points ELEARNING_DATABASE_URL at it).
function patch(file: string) {
  const result = spawnSync("npx", ["prisma", "db", "execute", "--schema=prisma/elearning/schema.prisma", "--file", `prisma/elearning/patches/${file}`], { encoding: "utf8", env: process.env });
  if (result.status !== 0) throw new Error(`${file} failed: ${result.stderr || result.stdout}`);
}

let schoolA: string, schoolB: string, studentA: string, studentB: string;
let sessionA: string, departmentA: string, courseA: string, profileA: string, sessionB: string, departmentB: string, profileB: string, callLog: string, listing: string;

async function student(label: string, institutionId: string) {
  const user = await prisma.user.create({ data: { firstName: "Synthetic", lastName: `Owner ${label}`, email: `owner-${label}-${tag}@${testDomain(`university-${label}`, tag)}`, password: "unused", role: "student", institutionMembership: { create: { institutionId, requestedRole: "student", emailVerifiedAt: new Date() } } } });
  return user.id;
}

async function academicRecords(label: string, userId: string) {
  const session = keep(await elearningDb.academicSession.create({ data: { name: `${label} session ${tag}` }, ...id }));
  const college = keep(await elearningDb.college.create({ data: { name: `${label} college ${tag}`, code: `${label}C-${tag}` }, ...id }));
  const department = keep(await elearningDb.department.create({ data: { name: `${label} dept ${tag}`, code: `${label}D-${tag}`, collegeId: college.id }, ...id }));
  const course = keep(await elearningDb.course.create({ data: { code: `${label} ${tag}`, title: "Synthetic", creditUnits: 2, departmentId: department.id }, ...id }));
  const profile = keep(await elearningDb.studentProfile.create({ data: { userId, departmentId: department.id, level: 100, admissionSessionId: session.id }, ...id }));
  return { session: session.id, department: department.id, course: course.id, profile: profile.id };
}

const owner = async (id: string) => (await elearningDb.$queryRawUnsafe<{ institutionId: string | null }[]>(
  `SELECT "institutionId" FROM "Course" WHERE id = $1 UNION ALL SELECT "institutionId" FROM "StudentProfile" WHERE id = $1 UNION ALL SELECT "institutionId" FROM "AcademicSession" WHERE id = $1 UNION ALL SELECT "institutionId" FROM "Department" WHERE id = $1 UNION ALL SELECT "institutionId" FROM "AiCallLog" WHERE id = $1`, id))[0]?.institutionId;

// Listings from before listings had a school. The generated client requires one now, so these use SQL.
const legacyListing = async (creatorId: string, kind: "GROUP" | "REQUEST") => (await prisma.$queryRawUnsafe<{ id: string }[]>(
  `INSERT INTO "BuddyListing" ("id", "creatorId", "kind", "title", "description", "privateDetails") VALUES ($1, $2, $3::"BuddyKind", 'Synthetic', 'Synthetic', 'Synthetic') RETURNING "id"`,
  randomUUID(), creatorId, kind))[0];
const listingSchool = async (id: string) => (await prisma.$queryRawUnsafe<{ institutionId: string | null }[]>(
  `SELECT "institutionId" FROM "BuddyListing" WHERE "id" = $1`, id))[0]?.institutionId;

before(async () => {
  patch("20261224_academic_owner_required.undo.sql");
  patch("20261224_ai_owner_required.undo.sql");
  await prisma.$executeRawUnsafe(`ALTER TABLE "BuddyListing" ALTER COLUMN "institutionId" DROP NOT NULL`);
  schoolA = (await createTestInstitution(tag, "A")).id;
  schoolB = (await createTestInstitution(tag, "B")).id;
  for (const institutionId of [schoolA, schoolB]) await elearningDb.academicWorkspace.create({ data: { institutionId } });
  studentA = await student("a", schoolA);
  studentB = await student("b", schoolB);
  ({ session: sessionA, department: departmentA, course: courseA, profile: profileA } = await academicRecords("A", studentA));
  ({ session: sessionB, department: departmentB, profile: profileB } = await academicRecords("B", studentB));
  callLog = keep(await elearningDb.aiCallLog.create({ data: { requestId: `owner-${tag}`, operation: "test", requestHash: "x", studentId: studentA, courseId: courseA }, ...id })).id;
  listing = keep(await legacyListing(studentA, "GROUP")).id;
});

after(async () => {
  const ids = [...mine];
  await elearningDb.aiCallLog.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.studentProfile.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.course.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.department.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.college.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.academicSession.deleteMany({ where: { id: { in: ids } } });
  await elearningDb.academicWorkspace.deleteMany({ where: { institutionId: { in: [schoolA, schoolB] } } });
  await prisma.buddyListing.deleteMany({ where: { id: { in: ids } } });
  // Fails, and so fails this file, if any academic record was left without a school.
  patch("20261224_academic_owner_required.sql");
  patch("20261224_ai_owner_required.sql");
  await prisma.$executeRawUnsafe(`ALTER TABLE "BuddyListing" ALTER COLUMN "institutionId" SET NOT NULL`);
  await removeTestData(tag);
  rmSync(undoDir, { recursive: true, force: true });
  await Promise.all([elearningDb.$disconnect(), prisma.$disconnect()]);
});

it("previews each school's records, the AI log and the Buddy listing, and writes nothing", async () => {
  const plan = await previewOwnership({ include });
  assert.equal(plan.uncertain.length, 0);
  const schoolOf = new Map(Object.values(plan.fills).flat().flatMap((f) => f.keys.map((k) => [k[0], f.institutionId])));
  for (const id of [sessionA, departmentA, courseA, profileA, callLog, listing]) assert.equal(schoolOf.get(id), schoolA, id);
  for (const id of [sessionB, departmentB, profileB]) assert.equal(schoolOf.get(id), schoolB, id);
  assert.equal(await owner(courseA), null);
});

it("applies, saves undo files, and a rerun changes nothing", async () => {
  const result = await applyOwnership(["academic", "ai", "buddy"], hosts, undoDir, { include });
  assert.deepEqual(result.filled, { academic: 10, ai: 1, buddy: 1 });
  assert.equal(result.undoFiles.length, 2);
  assert.ok(result.undoFiles.every((f) => existsSync(f)));
  assert.ok(!readdirSync(undoDir).some((f) => f.endsWith(".pending")));
  for (const id of [courseA, profileA, sessionA, callLog]) assert.equal(await owner(id), schoolA);
  assert.equal(await owner(profileB), schoolB);
  assert.equal(await listingSchool(listing), schoolA);
  // The scoped client now sees school A's course, and school B's client doesn't.
  const { scopeAcademicDatabase } = await import("@/services/e-learning/tenancy/database");
  assert.equal(await scopeAcademicDatabase(schoolA).course.count({ where: { id: courseA } }), 1);
  assert.equal(await scopeAcademicDatabase(schoolB).course.count({ where: { id: courseA } }), 0);

  const again = await applyOwnership(["academic", "ai", "buddy"], hosts, undoDir, { include });
  assert.deepEqual(again.filled, { academic: 0, ai: 0, buddy: 0 });
  assert.equal(again.undoFiles.length, 0);
});

it("refuses while anything is uncertain, writes nothing, and still applies a group that is certain", async () => {
  // A department with a student from each school: two schools, so it's uncertain.
  const college = keep(await elearningDb.college.create({ data: { name: `Mixed ${tag}`, code: `MIX-${tag}` }, ...id }));
  const mixed = keep(await elearningDb.department.create({ data: { name: `Mixed ${tag}`, code: `MIXD-${tag}`, collegeId: college.id }, ...id }));
  const session = keep(await elearningDb.academicSession.create({ data: { name: `Mixed ${tag}` }, ...id }));
  const otherA = await student("a2", schoolA), otherB = await student("b2", schoolB);
  for (const userId of [otherA, otherB]) keep(await elearningDb.studentProfile.create({ data: { userId, departmentId: mixed.id, level: 100, admissionSessionId: session.id }, ...id }));
  // Something certain that could be filled: a new course in school A's department.
  const fillable = keep(await elearningDb.course.create({ data: { code: `A2 ${tag}`, title: "Synthetic", creditUnits: 2, departmentId: departmentA }, ...id }));
  const second = keep(await legacyListing(otherB, "REQUEST"));

  await assert.rejects(applyOwnership(["academic", "ai", "buddy"], hosts, undoDir, { include }), (error: unknown) => {
    assert.ok(error instanceof OwnershipRefused);
    const [group] = error.plan.uncertain;
    assert.deepEqual(group.reasons, ["two-or-more-schools"]);
    assert.deepEqual(Object.keys(group.schools).sort(), [schoolA, schoolB].sort());
    return true;
  });
  assert.equal(await owner(fillable.id), null);
  assert.equal(await listingSchool(second.id), null);
  assert.ok(!readdirSync(undoDir).some((f) => f.endsWith(".pending")));

  // --only=buddy is not held up by the academic group.
  const buddy = await applyOwnership(["buddy"], hosts, undoDir, { include });
  assert.equal(buddy.filled.buddy, 1);
  assert.equal(await listingSchool(second.id), schoolB);
  const undo = readUndoFile(buddy.undoFiles[0]);
  assert.equal((await undoOwnership(undo)).cleared, 1);
  assert.equal(await listingSchool(second.id), null);
});

it("undo empties exactly the rows apply filled", async () => {
  const files = readdirSync(undoDir).map((f) => path.join(undoDir, f)).map((f) => ({ f, data: readUndoFile(f) }));
  const first = files.filter(({ data }) => data.groups.includes("academic") || data.groups.length === 1 && data.entries.some((e) => e.keys.some((k) => k[0] === listing)));
  for (const { data } of first) {
    const result = await undoOwnership(data);
    assert.equal(result.cleared, result.planned);
  }
  for (const id of [courseA, profileA, sessionA, profileB, callLog]) assert.equal(await owner(id), null, id);
  assert.equal(await listingSchool(listing), null);
  assert.throws(() => readUndoFile(`${files[0].f}.pending`), /never committed/);
  // The step 4 patch refuses, changing nothing, while these records have no school.
  assert.throws(() => patch("20261224_academic_owner_required.sql"), /no school yet/);
  assert.equal(await owner(courseA), null);
});

it("creates a workspace only for an approved, active school, and a rerun changes nothing", async () => {
  const pending = await createTestInstitution(tag, "owner-pending", { isApproved: false });
  await assert.rejects(createWorkspace(pending.id), /approved and active/);
  await assert.rejects(createWorkspace(`missing-${tag}`), /no institution/);
  assert.equal(await elearningDb.academicWorkspace.count({ where: { institutionId: pending.id } }), 0);
  const fresh = await createTestInstitution(tag, "owner-fresh");
  assert.deepEqual(await createWorkspace(fresh.id), { created: true });
  assert.deepEqual(await createWorkspace(fresh.id), { created: false });
  const saved = await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId: fresh.id } });
  assert.equal(saved.isReady, false);
  // This file runs with the step 4 patch undone, so opening it is refused until the columns are required.
  await assert.rejects(setWorkspaceReady(fresh.id, true), /don't require a school yet/);
  assert.equal((await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId: fresh.id } })).isReady, false);
  await assert.rejects(setWorkspaceReady(pending.id, true), /no E-Learning workspace/);
  await elearningDb.academicWorkspace.delete({ where: { institutionId: fresh.id } });
});
