// Uploading the student and staff lists: preview, save, upload again, and what reaches accounts that already exist.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { previewStudentCsv, saveStudentCsv, studentTemplate } from "@/services/institutions/school-admin/student-import.service";
import { getStudentDetails, listStudentActivity } from "@/services/institutions/school-admin/student-details.service";
import { recordSignIn } from "@/services/auth/record-sign-in";
import { deleteStudent, getStudentForEdit, updateStudent } from "@/services/institutions/school-admin/student-edit.service";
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
const mail = (name: string, school = s) => `${name}@${school.institution.defaultDomain}`;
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
  const bad = students(`Ada,Obi,,${mail("obi")},2024,PRGLST,R1,M1,`, `Bola,Ade,,${mail("ade")},2025,NOPE,R2,,`, `Chi,Eze,,${mail("eze")},2025,Programme lst,R3,,700`);
  const preview = await previewStudentCsv(admin, bad);
  assert.deepEqual(preview.errors.map((error) => error.line), [3, 4]);
  assert.match(preview.errors[0].message, /There is no programme "NOPE"/);
  assert.match(preview.errors[1].message, /level 700 can't be right/);
  await assert.rejects(saveStudentCsv(admin, bad), /2 errors/);
  assert.equal(await s.db.studentRecord.count({}), 0);

  const good = students(`Ada,Obi,,${mail("obi")},2024,PRGLST,R1,M1,`, `Bola,Ade,Tunde,${mail("ade")},2025,Programme lst,R2,,`, `Chi,Eze,,${mail("eze")},2026,PRGLST,R3,,200`);
  assert.deepEqual((await previewStudentCsv(admin, good)).rows.map((row) => row.cells.at(-1)), ["300", "200", "200"]);
  assert.deepEqual((await saveStudentCsv(admin, good)).totals, { new: 3, updated: 0, unchanged: 0 });
  assert.deepEqual((await previewStudentCsv(admin, good)).totals, { new: 0, updated: 0, unchanged: 3 });

  const list = await listStudentRecords(admin, { waiting: true });
  assert.deepEqual(list.people.map((person) => [person.name, person.level, person.joinedAt]), [["Ada Obi", 300, null], ["Bola Tunde Ade", 200, null], ["Chi Eze", 200, null]]);
  assert.deepEqual((await listStudentRecords(admin, { waiting: false, query: "r2" })).people.map((person) => person.name), ["Bola Tunde Ade"]);
  assert.deepEqual(list.people.map((person) => person.email), [mail("obi"), mail("ade"), mail("eze")]);
  assert.deepEqual((await listStudentRecords(admin, { waiting: false, query: mail("eze") })).people.map((person) => person.name), ["Chi Eze"]);
  assert.equal((await listStudentRecords(elsewhere, { waiting: false })).total, 0);
  assert.equal((await listAuditLog(admin, {})).items[0].what, "Uploaded the student list");
});

it("uploading again adds a matric number, never clears one, and corrects someone who signed up", async () => {
  const record = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } });
  const user = await s.member("student", "APPROVED");
  const profile = await createProfileFromRecord(s.db, record.id, user);
  assert.deepEqual([profile.level, profile.matricNumber], [300, "M1"]);
  await assert.rejects(createProfileFromRecord(s.db, record.id, await s.member("student", "APPROVED")), /already used to sign up/);

  const result = await saveStudentCsv(admin, students(`Adaeze,Obi,,${mail("obi")},2025,PRGLST,R1,,`, `Bola,Ade,Tunde,${mail("ade")},2025,PRGLST,R2,M2,`));
  assert.deepEqual(result.totals, { new: 0, updated: 2, unchanged: 0 });
  assert.equal(await nameOf(user), "Adaeze Obi");
  const changed = await s.db.studentProfile.findUniqueOrThrow({ where: { userId: user } });
  assert.deepEqual([changed.level, changed.matricNumber], [200, "M1"]);
  assert.equal(await s.db.studentRecord.count({}), 3);
  assert.match((await previewStudentCsv(admin, students(`Ada,Obi,,${mail("obi")},2025,PRGLST,R1,M2,`))).errors[0].message, /Reg no R1 belongs to Adaeze Obi, but matric no M2 to Bola Ade/);
});

it("an email can be corrected, but not taken from another student, and rows from before emails get theirs", async () => {
  const row = (email: string) => students(`Chi,Eze,,${email},2026,PRGLST,R3,,200`);
  assert.match((await previewStudentCsv(admin, row(mail("ade")))).errors[0].message, /already belongs to Bola Ade \(M2\)/);
  assert.match((await previewStudentCsv(admin, row("chi@gmail.com"))).errors[0].message, /must be an address ending in @/);
  await s.db.studentRecord.updateMany({ where: { regNumber: "R3" }, data: { email: null } });
  assert.deepEqual((await saveStudentCsv(admin, row(mail("chi.eze")))).totals, { new: 0, updated: 1, unchanged: 0 });
  assert.equal((await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R3" } })).email, mail("chi.eze"));
});

it("a student subdomain, when the school has one, is the one the list needs", async () => {
  const customDomain = `stu.${s.institution.defaultDomain}`;
  await prisma.institutionRoleDomain.create({ data: { institutionId: s.institution.id, role: "student", customDomain } });
  try {
    assert.ok((await studentTemplate(admin)).includes(`jane.doe@${customDomain}`));
    assert.match((await previewStudentCsv(admin, students(`New,Person,,${mail("new")},2026,PRGLST,R77,,`))).errors[0].message, /@stu\./);
  } finally { await prisma.institutionRoleDomain.deleteMany({ where: { institutionId: s.institution.id } }); }
});

it("an account from before the list joins it only when the names agree", async () => {
  const session = await s.db.academicSession.findFirstOrThrow({});
  const old = await s.member("student", "APPROVED"), stranger = await s.member("student", "APPROVED");
  for (const [userId, matricNumber] of [[old, "M8"], [stranger, "M9"]]) await s.db.studentProfile.create({ data: { userId, matricNumber, departmentId: s.science.id, programmeId: s.programme.id, level: 400, admissionSessionId: session.id } });
  await prisma.user.update({ where: { id: old }, data: { firstName: "Efe", lastName: "Udo" } });
  await saveStudentCsv(admin, students(`Efe,Udo,,${mail("udo")},2026,PRGLST,,M8,`, `Femi,Ojo,,${mail("ojo")},2026,PRGLST,,M9,`));
  const [joined, apart] = await Promise.all(["M8", "M9"].map((matricNumber) => s.db.studentRecord.findFirstOrThrow({ where: { matricNumber } })));
  assert.deepEqual([joined.userId, apart.userId], [old, null]);
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId: old } })).level, 100);
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId: stranger } })).level, 400);
});

it("one student can be edited, on the list and on their account, with the same checks as an upload", async () => {
  const record = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R2" } });
  const form = async (id = record.id) => (await getStudentForEdit(admin, id)).student;
  const edit = async (change: Record<string, string>, id = record.id) => updateStudent(admin, id, { ...await form(id), ...change });
  await assert.rejects(edit({ email: mail("chi.eze") }), /already belongs to Chi Eze/);
  await assert.rejects(edit({ email: "bola@gmail.com" }), /must be an address ending in @/);
  await assert.rejects(edit({ regNumber: "", matricNumber: "" }), /reg no or a matric no is needed/);
  await assert.rejects(edit({ matricNumber: "M1" }), /Matric no M1 already belongs to/);
  await assert.rejects(edit({ level: "700" }), /Choose a level/);
  await assert.rejects(updateStudent(elsewhere, record.id, await form()), /no longer on your list/);
  await edit({ lastName: "Ade-Ojo", email: mail("ojo.ade"), regNumber: "", level: "300" });
  assert.deepEqual(await form(), { firstName: "Bola", lastName: "Ade-Ojo", otherNames: "Tunde", email: mail("ojo.ade"), admissionYear: "2025", programmeId: s.programme.id, regNumber: "", matricNumber: "M2", level: "300" });
  assert.deepEqual([(await listAuditLog(admin, {})).items[0]].map(({ what, detail }) => [what, detail]), [["Edited the student Bola Ade-Ojo", "Was Bola Ade · Name, School email, Reg no, Level"]]);

  // Someone who signed up: their account follows, and the email stays the one they sign in with.
  const joined = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } });
  await edit({ firstName: "Ada", level: "400", email: "someone@else.test" }, joined.id);
  assert.equal(await nameOf(joined.userId!), "Ada Obi");
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId: joined.userId! } })).level, 400);
  assert.equal((await s.db.studentRecord.findUniqueOrThrow({ where: { id: joined.id } })).email, joined.email);
});

it("a student's page shows their details and activity, newest first, only to their own university", async () => {
  const joined = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } }), userId = joined.userId!;
  for (let i = 0; i < 21; i++) await recordSignIn({ id: userId, role: "student" }, i === 20 ? "google" : "credentials");
  await recordSignIn({ id: admin.userId, role: "institution_admin" }, "credentials");
  assert.equal(await prisma.signIn.count({ where: { userId: admin.userId } }), 0);

  const details = await getStudentDetails(admin, joined.id);
  assert.deepEqual([details.name, details.level, details.department, details.account?.closed, details.account?.lastSignIn?.method], ["Ada Obi", 400, "Science lst", false, "Google"]);
  const first = await listStudentActivity(admin, joined.id), second = await listStudentActivity(admin, joined.id, 2);
  assert.deepEqual([first.total, first.pages, first.items.length, second.items.length], [24, 2, 20, 4]);
  assert.deepEqual([first.items[0].what, first.items[0].detail], ["Signed in", "With Google"]);
  const all = [...first.items, ...second.items];
  assert.equal(new Set(all.map((item) => item.id)).size, 24);
  for (const what of ["Edited the student Ada Obi", "Signed up", "Added to the student list"]) assert.ok(second.items.some((item) => item.what === what), what);

  const waiting = await s.db.studentRecord.findFirstOrThrow({ where: { matricNumber: "M2" } });
  assert.equal((await getStudentDetails(admin, waiting.id)).account, null);
  assert.ok((await listStudentActivity(admin, waiting.id)).items.every((item) => item.kind === "change"));
  await assert.rejects(getStudentDetails(elsewhere, joined.id), /no longer on your list/);
  await assert.rejects(listStudentActivity(elsewhere, joined.id), /no longer on your list/);
});

it("deleting a student takes them off the list and closes their account; uploading them again opens it", async () => {
  const waiting = await s.db.studentRecord.findFirstOrThrow({ where: { matricNumber: "M2" } });
  await assert.rejects(deleteStudent(elsewhere, waiting.id), /no longer on your list/);
  await deleteStudent(admin, waiting.id);
  assert.equal(await s.db.studentRecord.count({ where: { id: waiting.id } }), 0);

  const joined = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } }), userId = joined.userId!;
  const account = () => prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { institutionMembership: true } });
  await deleteStudent(admin, joined.id);
  const closed = await account();
  assert.ok(closed.disabledAt && closed.sessionsRevokedAt && !closed.institutionMembership!.isActive);
  assert.equal(await s.db.studentProfile.count({ where: { userId } }), 1); // their records stay
  assert.match((await listAuditLog(admin, {})).items[0].what, /^Deleted the student Ada Obi$/);

  // A different person with a new number and email doesn't get the account; the same one does.
  await saveStudentCsv(admin, students(`Ada,Obi,,${mail("other.ada")},2025,PRGLST,R50,M50,`));
  assert.ok((await account()).disabledAt);
  await saveStudentCsv(admin, students(`Ada,Obi,,${mail("obi")},2025,PRGLST,R1,M1,`));
  const open = await account();
  assert.deepEqual([open.disabledAt, open.institutionMembership!.isActive], [null, true]);
  assert.equal((await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } })).userId, userId);
  assert.equal((await s.db.studentProfile.findUniqueOrThrow({ where: { userId } })).level, 200);
});

it("the staff list saves, joins a known lecturer by name or email, and moves people", async () => {
  const known = await s.member("faculty", "APPROVED", s.science.id);
  await prisma.user.update({ where: { id: known }, data: { firstName: "Grace", lastName: "Bello" } });
  assert.match((await previewStaffCsv(admin, staff(`Hope,Ike,,${mail("ike")},S2,Nowhere`))).errors[0].message, /There is no department "Nowhere"/);
  const file = staff(`Grace,Bello,,${mail("bello")},S1,SCILST`, `Hope,Ike,,${mail("ike")},S2,Arts lst`);
  assert.deepEqual((await saveStaffCsv(admin, file)).totals, { new: 2, updated: 0, unchanged: 0 });
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: known } })).staffId, "S1");
  assert.deepEqual((await listStaffRecords(admin, { waiting: true })).people.map((person) => [person.name, person.staffId, person.department]), [["Hope Ike", "S2", "Arts lst"]]);

  const pending = await s.member("faculty", "PENDING");
  const record = await s.db.staffRecord.findFirstOrThrow({ where: { staffId: "S2" } });
  await createLecturerFromRecord(s.db, record.id, pending);
  await saveStaffCsv(admin, staff(`Hope,Ike-Eze,,${mail("ike")},S2,SCILST`));
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: pending } })).departmentId, s.science.id);
  assert.equal(await nameOf(pending), "Hope Ike-Eze");
  assert.equal((await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: pending } })).staffStatus, "PENDING", "that account has another email");

  // A HOD can't be moved out from under their department.
  await s.db.hodProfile.create({ data: { userId: known, departmentId: s.science.id } });
  assert.match((await previewStaffCsv(admin, staff(`Grace,Bello,,${mail("bello")},S1,ARTLST`))).errors[0].message, /is the HOD of another department/);
});

it("the staff list goes by school email: it approves who was waiting, keeps DAPU, and never by name alone", async () => {
  const account = async (role: "faculty" | "dapu", status: "PENDING" | "APPROVED", name: string, department?: string) => {
    const id = await s.member(role, status, department);
    await prisma.user.update({ where: { id }, data: { firstName: name, lastName: "Staff", email: mail(name.toLowerCase()) } });
    return id;
  };
  const see = async (id: string) => { const user = await prisma.user.findUniqueOrThrow({ where: { id }, include: { institutionMembership: true } }); return [user.role, user.institutionMembership!.staffStatus]; };
  const row = (name: string, staffId: string, email = mail(name.toLowerCase())) => `${name},Staff,,${email},${staffId},SCILST`;
  const waiting = await account("faculty", "PENDING", "Wale", s.arts.id), oldDapu = await account("dapu", "APPROVED", "Dayo");
  const sameName = await account("faculty", "PENDING", "Sade", s.science.id);
  await saveStaffCsv(admin, staff(row("Wale", "S10"), row("Dayo", "S11"), row("Sade", "S12", mail("another.sade"))));
  assert.deepEqual(await see(waiting), ["faculty", "APPROVED"]);
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: waiting } })).departmentId, s.science.id);
  // Made as DAPU: now a lecturer of that department, and still DAPU.
  assert.deepEqual(await see(oldDapu), ["faculty", "APPROVED"]);
  assert.equal(await s.db.dapuProfile.count({ where: { userId: oldDapu } }), 1);
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: oldDapu } })).staffId, "S11");
  assert.deepEqual(await see(sameName), ["faculty", "PENDING"]);
  assert.equal((await s.db.staffRecord.findFirstOrThrow({ where: { staffId: "S12" } })).userId, null);
  assert.deepEqual((await saveStaffCsv(admin, staff(row("Wale", "S10")))).totals, { new: 0, updated: 0, unchanged: 1 });
  // An email belongs to one person on the list.
  assert.match((await previewStaffCsv(admin, staff(row("Wale", "S99")))).errors[0].message, /already belongs to Wale Staff \(S10\)/);
  assert.match((await previewStaffCsv(admin, staff(row("Zed", "S98", "zed@gmail.com")))).errors[0].message, /email/i);
});

it("saves the biggest file allowed in good time", async () => {
  const rows = Array.from({ length: 2000 }, (_, i) => `First${i},Last${i},,${mail(`s${i}`, other)},2026,PRGOTH,BIG${i},,`);
  const started = Date.now();
  assert.equal((await saveStudentCsv(elsewhere, students(...rows))).totals.new, 2000);
  assert.ok(Date.now() - started < 30_000, `took ${Date.now() - started} ms`);
});
