// Uploading the student and staff lists: preview, save, upload again, and what reaches accounts that already exist.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { previewStudentCsv, saveStudentCsv, studentTemplate } from "@/services/institutions/school-admin/student-import.service";
import { previewStaffCsv, saveStaffCsv } from "@/services/institutions/school-admin/staff-import.service";
import { listStudentRecords } from "@/services/institutions/school-admin/student-list.service";
import { listStaffRecords } from "@/services/institutions/school-admin/staff-list.service";
import { createProfileFromRecord } from "@/services/e-learning/student-management/student-records";
import { createLecturerFromRecord } from "@/services/e-learning/staff/staff-records";
import { STUDENT_CSV_HEADERS } from "@/services/institutions/school-admin/student-csv";
import { STAFF_CSV_HEADERS } from "@/services/institutions/school-admin/staff-csv";
import { listAuditLog } from "@/services/institutions/school-admin/audit-log.service";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>, other: Awaited<ReturnType<typeof staffSchool>>;
let admin: SchoolAdmin, elsewhere: SchoolAdmin;
const students = (...rows: string[]) => ({ csv: [STUDENT_CSV_HEADERS.join(","), ...rows].join("\n") });
const staff = (...rows: string[]) => ({ csv: [STAFF_CSV_HEADERS.join(","), ...rows].join("\n") });
const nameOf = async (id: string) => { const user = await prisma.user.findUniqueOrThrow({ where: { id } }); return `${user.firstName} ${user.lastName}`; };

before(async () => {
  s = await staffSchool(tag, "lst"); other = await staffSchool(tag, "oth");
  const as = async (school: typeof s) => ({ institutionId: school.institution.id, db: school.db, userId: await school.member("institution_admin", "APPROVED") }) as unknown as SchoolAdmin;
  admin = await as(s); elsewhere = await as(other);
  await s.db.academicSession.create({ data: { name: "2026/2027", isCurrent: true } });
});
after(async () => {
  for (const school of [s, other]) { await school.db.studentRecord.deleteMany({}); await school.db.staffRecord.deleteMany({}); await cleanStaffSchool(school.institution.id); }
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("previews without saving, refuses a file with errors whole, then saves with levels worked out", async () => {
  assert.match(await studentTemplate(admin), /,PRGLST,/);
  const bad = students("Ada,Obi,,2024,PRGLST,R1,M1,", "Bola,Ade,,2025,NOPE,R2,,", "Chi,Eze,,2025,Programme lst,R3,,900".replace("900", "700"));
  const preview = await previewStudentCsv(admin, bad);
  assert.deepEqual(preview.errors.map((error) => error.line), [3, 4]);
  assert.match(preview.errors[0].message, /There is no programme "NOPE"/);
  assert.match(preview.errors[1].message, /level 700 can't be right/);
  await assert.rejects(saveStudentCsv(admin, bad), /2 errors/);
  assert.equal(await s.db.studentRecord.count({}), 0);

  const good = students("Ada,Obi,,2024,PRGLST,R1,M1,", "Bola,Ade,Tunde,2025,Programme lst,R2,,", "Chi,Eze,,2026,PRGLST,R3,,200");
  assert.deepEqual((await previewStudentCsv(admin, good)).rows.map((row) => row.cells.at(-1)), ["300", "200", "200"]);
  assert.deepEqual((await saveStudentCsv(admin, good)).totals, { new: 3, updated: 0, unchanged: 0 });
  assert.deepEqual((await previewStudentCsv(admin, good)).totals, { new: 0, updated: 0, unchanged: 3 });

  const list = await listStudentRecords(admin, { waiting: true });
  assert.deepEqual(list.people.map((person) => [person.name, person.level, person.joinedAt]), [["Ada Obi", 300, null], ["Bola Tunde Ade", 200, null], ["Chi Eze", 200, null]]);
  assert.deepEqual((await listStudentRecords(admin, { waiting: false, query: "r2" })).people.map((person) => person.name), ["Bola Tunde Ade"]);
  assert.equal((await listStudentRecords(elsewhere, { waiting: false })).total, 0);
  assert.equal((await listAuditLog(admin, {})).items[0].what, "Uploaded the student list");
});

it("uploading again adds a matric number, never clears one, and corrects someone who signed up", async () => {
  const record = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } });
  const user = await s.member("student", "APPROVED");
  const profile = await createProfileFromRecord(s.db, record.id, user);
  assert.deepEqual([profile.level, profile.matricNumber], [300, "M1"]);
  await assert.rejects(createProfileFromRecord(s.db, record.id, await s.member("student", "APPROVED")), /already used to sign up/);

  const result = await saveStudentCsv(admin, students("Adaeze,Obi,,2025,PRGLST,R1,,", "Bola,Ade,Tunde,2025,PRGLST,R2,M2,"));
  assert.deepEqual(result.totals, { new: 0, updated: 2, unchanged: 0 });
  assert.equal(await nameOf(user), "Adaeze Obi");
  const changed = await s.db.studentProfile.findUniqueOrThrow({ where: { userId: user } });
  assert.deepEqual([changed.level, changed.matricNumber], [200, "M1"]);
  assert.equal(await s.db.studentRecord.count({}), 3);
  assert.match((await previewStudentCsv(admin, students("Ada,Obi,,2025,PRGLST,R1,M2,"))).errors[0].message, /Reg no R1 belongs to Adaeze Obi, but matric no M2 to Bola Ade/);
});

it("an account from before the list joins it only when the names agree", async () => {
  const session = await s.db.academicSession.findFirstOrThrow({});
  const old = await s.member("student", "APPROVED"), stranger = await s.member("student", "APPROVED");
  for (const [userId, matricNumber] of [[old, "M8"], [stranger, "M9"]]) await s.db.studentProfile.create({ data: { userId, matricNumber, departmentId: s.science.id, programmeId: s.programme.id, level: 400, admissionSessionId: session.id } });
  await prisma.user.update({ where: { id: old }, data: { firstName: "Efe", lastName: "Udo" } });
  await saveStudentCsv(admin, students("Efe,Udo,,2026,PRGLST,,M8,", "Femi,Ojo,,2026,PRGLST,,M9,"));
  const [joined, apart] = await Promise.all(["M8", "M9"].map((matricNumber) => s.db.studentRecord.findFirstOrThrow({ where: { matricNumber } })));
  assert.deepEqual([joined.userId, apart.userId], [old, null]);
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId: old } })).level, 100);
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId: stranger } })).level, 400);
});

it("the staff list saves, joins a known lecturer, moves people, and never approves anyone", async () => {
  const known = await s.member("faculty", "APPROVED", s.science.id);
  await prisma.user.update({ where: { id: known }, data: { firstName: "Grace", lastName: "Bello" } });
  assert.match((await previewStaffCsv(admin, staff("Hope,Ike,,S2,Nowhere"))).errors[0].message, /There is no department "Nowhere"/);
  const file = staff("Grace,Bello,,S1,SCILST", "Hope,Ike,,S2,Arts lst");
  assert.deepEqual((await saveStaffCsv(admin, file)).totals, { new: 2, updated: 0, unchanged: 0 });
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: known } })).staffId, "S1");
  assert.deepEqual((await listStaffRecords(admin, { waiting: true })).people.map((person) => [person.name, person.staffId, person.department]), [["Hope Ike", "S2", "Arts lst"]]);

  const pending = await s.member("faculty", "PENDING");
  const record = await s.db.staffRecord.findFirstOrThrow({ where: { staffId: "S2" } });
  await createLecturerFromRecord(s.db, record.id, pending);
  await saveStaffCsv(admin, staff("Hope,Ike-Eze,,S2,SCILST"));
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: pending } })).departmentId, s.science.id);
  assert.equal(await nameOf(pending), "Hope Ike-Eze");
  assert.equal((await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: pending } })).staffStatus, "PENDING");

  // A HOD can't be moved out from under their department.
  await s.db.hodProfile.create({ data: { userId: known, departmentId: s.science.id } });
  assert.match((await previewStaffCsv(admin, staff("Grace,Bello,,S1,ARTLST"))).errors[0].message, /is the HOD of another department/);
});

it("saves the biggest file allowed in good time", async () => {
  const rows = Array.from({ length: 2000 }, (_, i) => `First${i},Last${i},,2026,PRGOTH,BIG${i},,`);
  const started = Date.now();
  assert.equal((await saveStudentCsv(elsewhere, students(...rows))).totals.new, 2000);
  assert.ok(Date.now() - started < 30_000, `took ${Date.now() - started} ms`);
});
