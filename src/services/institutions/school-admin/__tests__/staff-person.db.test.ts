// One lecturer in the institution admin area: their page, editing, deleting and coming back. And people who stay on the
// lists with their old email after the university changes its domain.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { recordSignIn } from "@/services/auth/record-sign-in";
import { startStaffSignup } from "@/services/auth/staff-signup/start-staff-signup";
import { startStudentSignup } from "@/services/auth/student-signup/start-student-signup";
import { makeDapu, removeDapu } from "@/services/institutions/school-admin/dapu.service";
import { getStaffDetails, listStaffActivity } from "@/services/institutions/school-admin/staff-details.service";
import { deleteStaff, getStaffForEdit, updateStaff } from "@/services/institutions/school-admin/staff-edit.service";
import { previewStaffCsv, saveStaffCsv } from "@/services/institutions/school-admin/staff-import.service";
import { previewStudentCsv, saveStudentCsv } from "@/services/institutions/school-admin/student-import.service";
import { getStudentForEdit, updateStudent } from "@/services/institutions/school-admin/student-edit.service";
import { listPeople } from "@/services/institutions/school-admin/directory.service";
import { listAuditLog } from "@/services/institutions/school-admin/audit-log.service";
import { STAFF_CSV_HEADERS } from "@/services/institutions/school-admin/staff-csv";
import { STUDENT_CSV_HEADERS } from "@/services/institutions/school-admin/student-csv";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>, other: Awaited<ReturnType<typeof staffSchool>>;
let admin: SchoolAdmin, elsewhere: SchoolAdmin;
const file = (headers: readonly string[], rows: string[]) => ({ csv: [headers.join(","), ...rows].join("\n") });
const staff = (...rows: string[]) => file(STAFF_CSV_HEADERS, rows), students = (...rows: string[]) => file(STUDENT_CSV_HEADERS, rows);
const mail = (name: string) => `${name}.${tag}@${s.institution.defaultDomain}`;
const record = (staffId: string) => s.db.staffRecord.findFirstOrThrow({ where: { staffId } });
const account = (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, include: { institutionMembership: true } });

/** A lecturer on the list who has signed up. */
async function lecturer(name: string, staffId: string) {
  const userId = await s.member("faculty", "APPROVED", s.science.id);
  await prisma.user.update({ where: { id: userId }, data: { firstName: name, lastName: "Staff", email: mail(name.toLowerCase()) } });
  await saveStaffCsv(admin, staff(`${name},Staff,,${mail(name.toLowerCase())},${staffId},SCIPER`));
  const { id, userId: joined } = await record(staffId);
  assert.equal(joined, userId);
  return { id, userId };
}

before(async () => {
  s = await staffSchool(tag, "per"); other = await staffSchool(tag, "pot");
  const as = async (school: typeof s) => ({ institutionId: school.institution.id, db: school.db, userId: await school.member("institution_admin", "APPROVED") }) as unknown as SchoolAdmin;
  admin = await as(s); elsewhere = await as(other);
});
after(async () => {
  await prisma.pendingSignup.deleteMany({ where: { email: { contains: tag } } });
  for (const school of [s, other]) { await school.db.studentRecord.deleteMany({}); await school.db.staffRecord.deleteMany({}); await cleanStaffSchool(school.institution.id); }
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("a lecturer can be edited, on the list and on their account, with the same checks as an upload", async () => {
  const { id, userId } = await lecturer("Grace", "S1");
  await saveStaffCsv(admin, staff(`Hope,Ike,,${mail("hope")},S2,SCIPER`));
  const hope = (await record("S2")).id;
  const edit = async (change: Record<string, string>, who = hope) => updateStaff(admin, who, { ...(await getStaffForEdit(admin, who)).staff, ...change });
  await assert.rejects(edit({ email: "hope@gmail.com" }), /must be an address ending in @/);
  await assert.rejects(edit({ email: "" }), /school email is missing/);
  await assert.rejects(edit({ email: mail("grace") }), /already belongs to Grace Staff/);
  await assert.rejects(edit({ staffId: "s1" }), /Staff ID S1 already belongs to Grace Staff/);
  await assert.rejects(edit({ firstName: "" }), /first name is missing/);
  await assert.rejects(edit({ departmentId: other.science.id }), /Choose a department/);
  await assert.rejects(updateStaff(elsewhere, hope, {}), /no longer on your list/);
  await edit({ lastName: "Ike-Eze", email: mail("hope.ike"), departmentId: s.arts.id });
  assert.deepEqual((await listAuditLog(admin, {})).items.slice(0, 1).map(({ what, detail }) => [what, detail]), [["Edited the lecturer Hope Ike-Eze", "Was Hope Ike · Name, School email, Department"]]);

  // Signed up: the account follows, and the email stays the one they sign in with.
  await edit({ firstName: "Gracie", staffId: "S1B", departmentId: s.arts.id, email: "x@else.test" }, id);
  const user = await account(userId), profile = await s.db.facultyProfile.findUniqueOrThrow({ where: { userId } });
  assert.deepEqual([user.firstName, user.email, profile.staffId, profile.departmentId], ["Gracie", mail("grace"), "S1B", s.arts.id]);
  assert.equal((await record("S1B")).email, mail("grace"));

  // Not out from under a department they are responsible for; other details still can change.
  await s.db.hodProfile.create({ data: { userId, departmentId: s.arts.id } });
  await assert.rejects(edit({ departmentId: s.science.id }, id), /is the HOD in their department/);
  await edit({ otherNames: "Ada" }, id);
  await s.db.hodProfile.deleteMany({ where: { userId } });
  const session = await s.db.academicSession.create({ data: { name: "2026/2027", isCurrent: true } });
  await s.db.levelAdvisorAssignment.create({ data: { facultyUserId: userId, programmeId: s.programme.id, level: 200, academicSessionId: session.id, createdByUserId: admin.userId } });
  await assert.rejects(edit({ departmentId: s.science.id }, id), /is a level adviser in their department/);
  await assert.rejects(deleteStaff(admin, id), /is the level adviser for Programme per, 200 Level/);
  assert.deepEqual((await getStaffDetails(admin, id)).advises, ["Programme per, 200 Level"]);
});

it("a lecturer's page shows their details and activity, only to their own university", async () => {
  const { id, userId } = await lecturer("Musa", "S3");
  for (let i = 0; i < 21; i++) await recordSignIn({ id: userId, role: "faculty" }, "credentials");
  await makeDapu(admin, userId);
  const details = await getStaffDetails(admin, id);
  assert.deepEqual([details.name, details.role, details.department, details.college, details.account?.approved, details.account?.lastSignIn?.method, details.courses], ["Musa Staff", "DAPU", "Science per", s.college.name, true, "password", []]);
  const [first, second] = [await listStaffActivity(admin, id), await listStaffActivity(admin, id, 2)];
  const all = [...first.items, ...second.items];
  assert.deepEqual([first.items.length, first.pages, new Set(all.map((item) => item.id)).size], [20, 2, first.total]);
  assert.match(first.items[0].what, /^Made Musa Staff DAPU$/);
  for (const what of ["Signed up", "Added to the staff list"]) assert.ok(all.some((item) => item.what === what), what);
  await removeDapu(admin, userId);
  for (const read of [getStaffDetails, listStaffActivity, getStaffForEdit, deleteStaff]) await assert.rejects(read(elsewhere, id), /no longer on your list/);

  // The directory's account views know whose page to open, and that some accounts have none.
  const unlisted = await s.member("faculty", "APPROVED", s.science.id);
  const { people } = await listPeople(admin, { group: "staff" });
  assert.deepEqual([userId, unlisted].map((user) => people.find((person) => person.userId === user)?.recordId), [id, null]);
});

it("deleting a lecturer waits for their roles to end, closes the account, and the same school email opens it again", async () => {
  const { id, userId } = await lecturer("Bisi", "S4");
  await makeDapu(admin, userId);
  await assert.rejects(deleteStaff(admin, id), /is DAPU\. Remove them as DAPU first/);
  await removeDapu(admin, userId);
  await s.db.hodProfile.create({ data: { userId, departmentId: s.science.id } });
  await assert.rejects(deleteStaff(admin, id), /is the HOD of Science per/);
  await s.db.hodProfile.deleteMany({ where: { userId } });
  assert.equal((await account(userId)).disabledAt, null);

  await deleteStaff(admin, id);
  const closed = await account(userId);
  assert.ok(closed.disabledAt && closed.sessionsRevokedAt && !closed.institutionMembership!.isActive);
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId } })).staffId, null);
  assert.equal((await listAuditLog(admin, {})).items[0].what, "Deleted the lecturer Bisi Staff");
  await assert.rejects(deleteStaff(admin, id), /no longer on your list/);

  // The same name with another email is somebody else, and can have the staff ID.
  await saveStaffCsv(admin, staff(`Bisi,Staff,,${mail("bisi2")},S4,SCIPER`));
  assert.deepEqual([(await record("S4")).userId, !!(await account(userId)).disabledAt], [null, true]);
  await saveStaffCsv(admin, staff(`Bisi,Staff,,${mail("bisi")},S5,ARTPER`));
  const open = await account(userId);
  assert.deepEqual([open.disabledAt, open.institutionMembership!.isActive, (await record("S5")).userId], [null, true, userId]);
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId } })).departmentId, s.arts.id);
});

it("after a domain change people already here keep their email everywhere; only new ones need the new domain", async () => {
  const old = await lecturer("Olu", "S20"), oldMail = mail("olu"), unlisted = await s.member("faculty", "APPROVED", s.science.id);
  await prisma.user.update({ where: { id: unlisted }, data: { email: mail("never.listed") } });
  await saveStaffCsv(admin, staff(`Waiting,Staff,,${mail("waiting")},S21,SCIPER`));
  const student = `Ada,Obi,,${mail("ada")},2025,PRGPER,R1,M1,`;
  await saveStudentCsv(admin, students(student));
  const domain = `new-${tag}.example.test`;
  await prisma.institutionRoleDomain.createMany({ data: ["student", "faculty"].map((role) => ({ institutionId: s.institution.id, role, customDomain: domain })) as never });
  await prisma.institution.update({ where: { id: s.institution.id }, data: { stage: "LIVE" } });

  // Uploading the same lists again, with one new person on each domain.
  const again = [`Olu,Staff,,${oldMail},S20,ARTPER`, `Waiting,Staff,,${mail("waiting")},S21,SCIPER`, `Listed,Late,,${mail("never.listed")},S22,SCIPER`, `New,Person,,new@${domain},S23,SCIPER`];
  const refused = await previewStaffCsv(admin, staff(...again, `Late,Comer,,${mail("late")},S24,SCIPER`));
  assert.deepEqual(refused.errors.map((error) => error.line), [6]);
  assert.match(refused.errors[0].message, new RegExp(`must be an address ending in @${domain}`));
  assert.deepEqual((await saveStaffCsv(admin, staff(...again))).totals, { new: 2, updated: 1, unchanged: 1 });
  assert.equal((await record("S22")).userId, unlisted);
  // An old email is only for whoever has it.
  assert.match((await previewStaffCsv(admin, staff(`Some,One,,${mail("waiting")},S30,SCIPER`))).errors[0].message, /already belongs to Waiting Staff/);
  assert.equal((await previewStudentCsv(admin, students(student, `Bola,Ade,,${mail("bola")},2025,PRGPER,R2,,`))).errors.length, 1);

  // Editing: the saved email may stay, a changed one needs the new domain.
  const waiting = (await record("S21")).id, form = (await getStaffForEdit(admin, waiting)).staff;
  await updateStaff(admin, waiting, { ...form, otherNames: "Still" });
  await assert.rejects(updateStaff(admin, waiting, { ...form, email: mail("changed") }), /must be an address ending in @new-/);
  const ada = await s.db.studentRecord.findFirstOrThrow({ where: { regNumber: "R1" } }), adaForm = (await getStudentForEdit(admin, ada.id)).student;
  await updateStudent(admin, ada.id, { ...adaForm, otherNames: "Still" });
  await assert.rejects(updateStudent(admin, ada.id, { ...adaForm, email: mail("changed") }), /must be an address ending in @new-/);

  // Signing up: the old address typed whole. Someone who isn't on the list still can't, on either domain.
  const institutionId = s.institution.id, sent: string[] = [], send = async (email: string) => { sent.push(email); };
  await startStaffSignup({ institutionId, localPart: mail("waiting").toUpperCase() }, send);
  await startStudentSignup({ institutionId, localPart: mail("ada") }, send);
  await startStaffSignup({ institutionId, localPart: "new" }, send);
  assert.deepEqual(sent, [mail("waiting"), mail("ada"), `new@${domain}`]);
  for (const localPart of [mail("stranger"), "stranger"]) await assert.rejects(startStaffSignup({ institutionId, localPart }, send), /hasn't added stranger/);
  assert.equal((await account(old.userId)).disabledAt, null);
});
