// The institution admin makes a lecturer DAPU and takes it away again.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { sessionRole } from "@/services/e-learning/tenancy/responsibilities";
import { appointHod } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { makeDapu, removeDapu } from "@/services/institutions/school-admin/dapu.service";
import { listAuditLog } from "@/services/institutions/school-admin/audit-log.service";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>, other: Awaited<ReturnType<typeof staffSchool>>;
let admin: SchoolAdmin, elsewhere: SchoolAdmin;
const roleOf = async (id: string) => sessionRole(await prisma.user.findUniqueOrThrow({ where: { id }, select: { id: true, role: true, institutionMembership: { select: { institutionId: true, isActive: true, staffStatus: true } } } }));

before(async () => {
  s = await staffSchool(tag, "dap"); other = await staffSchool(tag, "dpo");
  const as = async (school: typeof s) => ({ institutionId: school.institution.id, db: school.db, userId: await school.member("institution_admin", "APPROVED") }) as unknown as SchoolAdmin;
  admin = await as(s); elsewhere = await as(other);
});
after(async () => {
  await prisma.dapuDelegation.deleteMany({ where: { institutionId: { in: [s.institution.id, other.institution.id] } } });
  for (const school of [s, other]) await cleanStaffSchool(school.institution.id);
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("a lecturer is DAPU from their next request, until it is taken away; the account stays a lecturer", async () => {
  const lecturer = await s.member("faculty", "APPROVED", s.science.id), granter = await s.member("dapu", "APPROVED");
  await prisma.dapuDelegation.create({ data: { institutionId: s.institution.id, userId: lecturer, grantedByUserId: granter } });
  assert.equal(await roleOf(lecturer), "faculty");
  const twice = await Promise.allSettled([makeDapu(admin, lecturer), makeDapu(admin, lecturer)]);
  assert.equal(twice.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(await roleOf(lecturer), "dapu");
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: lecturer } })).role, "faculty");
  assert.equal(await prisma.dapuDelegation.count({ where: { userId: lecturer, isActive: true } }), 0, "limited access ends");
  assert.match((await listAuditLog(admin, {})).items[0].what, /^Made .* DAPU$/);
  await assert.rejects(removeDapu(elsewhere, lecturer), /isn't DAPU/);
  await removeDapu(admin, lecturer);
  assert.equal(await roleOf(lecturer), "faculty");
  await assert.rejects(removeDapu(admin, lecturer), /isn't DAPU/);
  assert.match((await listAuditLog(admin, {})).items[0].what, /^Removed .* as DAPU$/);
});

it("only this school's approved lecturers, and never someone who is HOD", async () => {
  const pending = await s.member("faculty", "PENDING", s.science.id), student = await s.member("student", "APPROVED"), theirs = await other.member("faculty", "APPROVED", other.science.id);
  for (const id of [pending, student, theirs, "nobody"]) await assert.rejects(makeDapu(admin, id), /approved lecturer of your university/);
  await assert.rejects(makeDapu(admin, await s.member("faculty", "APPROVED")), /no department yet/);
  const hod = await s.member("faculty", "APPROVED", s.arts.id);
  await s.db.hodProfile.create({ data: { userId: hod, departmentId: s.arts.id } });
  await assert.rejects(makeDapu(admin, hod), /is the HOD of Arts dap/);
  assert.equal(await roleOf(hod), "hod");
  // The other way round, and both at once.
  const dapu = { institutionId: s.institution.id, db: s.db, userId: await s.member("dapu", "APPROVED") };
  const held = await s.member("faculty", "APPROVED", s.science.id), raced = await s.member("faculty", "APPROVED", s.science.id);
  await makeDapu(admin, held);
  await assert.rejects(appointHod(dapu, { departmentId: s.science.id, userId: held }));
  const race = await Promise.allSettled([makeDapu(admin, raced), appointHod(dapu, { departmentId: s.science.id, userId: raced })]);
  assert.equal(race.filter((result) => result.status === "fulfilled").length, 1);
  await assert.rejects(removeDapu(admin, await s.member("dapu", "APPROVED")), /Upload your staff list/);
});
