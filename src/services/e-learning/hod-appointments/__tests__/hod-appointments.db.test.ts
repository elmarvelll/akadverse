import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { appointHod, listDepartmentHods, removeHod } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { convertHodAccounts } from "@/services/e-learning/hod-appointments/convert-hod-accounts";
import { sessionRole } from "@/services/e-learning/tenancy/responsibilities";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let a: Awaited<ReturnType<typeof staffSchool>>, b: Awaited<ReturnType<typeof staffSchool>>;
let dapuA: string, dapuB: string;
const asDapu = (school: typeof a, userId: string) => ({ institutionId: school.institution.id, db: school.db, userId });
const roleSource = (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, select: { id: true, role: true, institutionMembership: { select: { institutionId: true, isActive: true, staffStatus: true } } } });

before(async () => {
  a = await staffSchool(tag, "a");
  b = await staffSchool(tag, "b");
  dapuA = await a.member("dapu", "APPROVED");
  dapuB = await b.member("dapu", "APPROVED");
});
after(async () => {
  await cleanStaffSchool(a.institution.id);
  await cleanStaffSchool(b.institution.id);
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("DAPU appoints an approved lecturer of the department; the same account then acts as HOD, and stops when removed", async () => {
  const lecturer = await a.member("faculty", "APPROVED", a.science.id);
  const pending = await a.member("faculty", "PENDING", a.science.id);
  const artsLecturer = await a.member("faculty", "APPROVED", a.arts.id);
  await assert.rejects(appointHod(asDapu(a, dapuA), { departmentId: a.science.id, userId: pending }), /approved lecturer/);
  await assert.rejects(appointHod(asDapu(a, dapuA), { departmentId: a.science.id, userId: artsLecturer }), /approved lecturer/);

  const listed = (await listDepartmentHods(asDapu(a, dapuA))).find((item) => item.id === a.science.id)!;
  assert.deepEqual(listed.candidates.map((item) => item.userId), [lecturer]);

  await appointHod(asDapu(a, dapuA), { departmentId: a.science.id, userId: lecturer });
  const after1 = await roleSource(lecturer);
  assert.equal(after1.role, "faculty", "the account's role doesn't change");
  assert.equal(await sessionRole(after1), "hod");
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: a.institution.id, action: "HOD_APPOINTED", targetId: lecturer } }), 1);

  // One HOD per department, one department per HOD.
  const second = await a.member("faculty", "APPROVED", a.science.id);
  await assert.rejects(appointHod(asDapu(a, dapuA), { departmentId: a.science.id, userId: second }), /already has a HOD/);

  await assert.rejects(removeHod(asDapu(a, dapuA), { departmentId: a.science.id, expectedUserId: second }), /changed since you opened/);
  await removeHod(asDapu(a, dapuA), { departmentId: a.science.id, expectedUserId: lecturer });
  assert.equal(await sessionRole(await roleSource(lecturer)), "faculty");
  assert.equal(await a.db.facultyProfile.count({ where: { userId: lecturer } }), 1, "still a lecturer");
});

it("appointing a level adviser needs confirmation, then ends the adviser role for this session only", async () => {
  const adviser = await a.member("faculty", "APPROVED", a.arts.id);
  const past = await a.db.academicSession.create({ data: { name: `2024/2025 ${tag}` } });
  const current = await a.db.academicSession.create({ data: { name: `2026/2027 ${tag}`, isCurrent: true } });
  await a.db.levelAdvisorAssignment.create({ data: { facultyUserId: adviser, programmeId: a.programme.id, level: 100, academicSessionId: past.id, createdByUserId: dapuA } });
  await a.db.levelAdvisorAssignment.create({ data: { facultyUserId: adviser, programmeId: a.programme.id, level: 200, academicSessionId: current.id, createdByUserId: dapuA } });

  const listed = (await listDepartmentHods(asDapu(a, dapuA))).find((item) => item.id === a.arts.id)!;
  assert.deepEqual(listed.candidates.find((item) => item.userId === adviser)?.advises, [`${a.programme.code} 200 level`]);

  await assert.rejects(appointHod(asDapu(a, dapuA), { departmentId: a.arts.id, userId: adviser }), /level adviser .*Confirm to continue/);
  assert.equal(await a.db.hodProfile.count({ where: { userId: adviser } }), 0);
  const result = await appointHod(asDapu(a, dapuA), { departmentId: a.arts.id, userId: adviser, confirmEndAdviser: true });
  assert.equal(result.endedAdviserRoles, 1);
  assert.equal(await a.db.levelAdvisorAssignment.count({ where: { facultyUserId: adviser, academicSessionId: current.id } }), 0);
  assert.equal(await a.db.levelAdvisorAssignment.count({ where: { facultyUserId: adviser, academicSessionId: past.id } }), 1, "earlier sessions stay as history");
  await removeHod(asDapu(a, dapuA), { departmentId: a.arts.id, expectedUserId: adviser });
});

it("another school's DAPU can't appoint into or remove from this school", async () => {
  const lecturer = await a.member("faculty", "APPROVED", a.science.id);
  await assert.rejects(appointHod(asDapu(b, dapuB), { departmentId: a.science.id, userId: lecturer }), /Department not found/);
  await appointHod(asDapu(a, dapuA), { departmentId: a.science.id, userId: lecturer });
  await assert.rejects(removeHod(asDapu(b, dapuB), { departmentId: a.science.id }), /no HOD/);
  assert.equal(await a.db.hodProfile.count({ where: { departmentId: a.science.id } }), 1);
  assert.ok(!(await listDepartmentHods(asDapu(b, dapuB))).some((item) => item.id === a.science.id));
  await removeHod(asDapu(a, dapuA), { departmentId: a.science.id, expectedUserId: lecturer });
});

it("conversion: an old HOD account becomes a lecturer who is HOD; a waiting HOD sign-up waits as a lecturer; dry run changes nothing", async () => {
  // An approved account with the old HOD role and no lecturer profile.
  const oldHod = await b.member("hod", "APPROVED");
  await b.db.hodProfile.create({ data: { userId: oldHod, departmentId: b.science.id } });
  // A HOD sign-up still waiting (the migration already made it a pending lecturer), with the HOD profile sign-up made.
  const waiting = await b.member("faculty", "PENDING");
  await b.db.hodProfile.create({ data: { userId: waiting, departmentId: b.arts.id } });
  // An old HOD account that heads nothing: left for a person to check.
  const stray = await b.member("hod", "APPROVED");

  const scope = { institutionId: b.institution.id, db: b.db };
  const preview = await convertHodAccounts(scope, { dryRun: true });
  assert.deepEqual(preview.converted, [oldHod]);
  assert.deepEqual(preview.pendingSwapped, [waiting]);
  assert.deepEqual(preview.skipped.map((item) => item.userId), [stray]);
  assert.equal((await roleSource(oldHod)).role, "hod", "dry run changes nothing");

  await convertHodAccounts(scope, { dryRun: false });
  const converted = await roleSource(oldHod);
  assert.equal(converted.role, "faculty");
  assert.equal((await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: oldHod } })).requestedRole, "faculty");
  assert.equal((await b.db.facultyProfile.findUniqueOrThrow({ where: { userId: oldHod } })).departmentId, b.science.id);
  assert.equal(await sessionRole(converted), "hod", "still acts as HOD");
  assert.equal(await b.db.hodProfile.count({ where: { userId: waiting } }), 0);
  assert.equal((await b.db.facultyProfile.findUniqueOrThrow({ where: { userId: waiting } })).departmentId, b.arts.id);

  const again = await convertHodAccounts(scope, { dryRun: false });
  assert.deepEqual([again.converted, again.pendingSwapped], [[], []], "running it again changes nothing");
});
