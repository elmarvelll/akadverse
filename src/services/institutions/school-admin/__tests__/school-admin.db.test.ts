import "@tests/helpers/env";
import { after, before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";

// Email and Next's cache tags are faked; everything else runs on the local test databases.
const emails: { to: string; type: string; html: string }[] = [];
mock.module("@/services/marketplace/notifications/email-outbox", {
  namedExports: {
    MAX_EMAIL_ATTEMPTS: 8,
    enqueueEmail: async (email: { to: string; type: string; html: string }) => { emails.push(email); return `outbox-${emails.length}`; },
    deliverEmail: async () => "sent", deliverEmails: async () => {}, nextRetryDelayMs: () => 1000, runEmailRetrySweep: async () => ({}),
  },
});
mock.module("@/lib/cache/institutions/invalidation.server", { namedExports: { invalidateInstitutionSignupCache: () => {} } });

// Private file storage, faked: uploaded files by path, with their sizes.
const files = new Map<string, number>();
mock.module("@/lib/storage/supabase-storage", {
  namedExports: {
    ensureBucket: async () => {}, createSignedUploadUrl: async (_bucket: string, path: string) => ({ uploadUrl: `https://upload.test/${path}`, path }),
    getObjectSize: async (_bucket: string, path: string) => files.get(path) ?? null, removeObject: async (_bucket: string, path: string) => { files.delete(path); },
    removeFolder: async () => {}, createSignedDownloadUrl: async (_bucket: string, path: string) => `https://files.test/${path}`,
  },
});

let domains: typeof import("@/services/institutions/school-admin/domains.service");
let changes: typeof import("@/services/institutions/school-admin/domain-changes.service");
let structure: typeof import("@/services/institutions/school-admin/structure.service");
let csvImport: typeof import("@/services/institutions/school-admin/structure-import.service");
let semesters: typeof import("@/services/institutions/school-admin/semesters.service");
let admins: typeof import("@/services/institutions/school-admin/admins.service");
let stage: typeof import("@/services/institutions/school-admin/stage.service");
let links: typeof import("@/services/institutions/onboarding/account-links");
let settings: typeof import("@/services/institutions/school-admin/settings.service");
let notifications: typeof import("@/services/institutions/staff-approval/notifications");
let auditLog: typeof import("@/services/institutions/school-admin/audit-log.service");
let bell: typeof import("@/services/institutions/school-admin/notifications.service");
let directory: typeof import("@/services/institutions/school-admin/directory.service");
let overview: typeof import("@/services/institutions/school-admin/overview.service");
before(async () => {
  settings = await import("@/services/institutions/school-admin/settings.service");
  notifications = await import("@/services/institutions/staff-approval/notifications");
  auditLog = await import("@/services/institutions/school-admin/audit-log.service");
  bell = await import("@/services/institutions/school-admin/notifications.service");
  directory = await import("@/services/institutions/school-admin/directory.service");
  overview = await import("@/services/institutions/school-admin/overview.service");
  domains = await import("@/services/institutions/school-admin/domains.service");
  changes = await import("@/services/institutions/school-admin/domain-changes.service");
  structure = await import("@/services/institutions/school-admin/structure.service");
  csvImport = await import("@/services/institutions/school-admin/structure-import.service");
  semesters = await import("@/services/institutions/school-admin/semesters.service");
  admins = await import("@/services/institutions/school-admin/admins.service");
  stage = await import("@/services/institutions/school-admin/stage.service");
  links = await import("@/services/institutions/onboarding/account-links");
});

const tag = testTag();
const rootA = testDomain("root-a", tag);
const rootB = testDomain("root-b", tag);
let adminA: SchoolAdmin, adminB: SchoolAdmin, dapuA: string;

async function makeAdmin(label: string, root: string): Promise<SchoolAdmin> {
  const school = await createTestInstitution(tag, label, { defaultDomain: root, discoveredDomains: [root], stage: "SETUP", elearningEnabled: true });
  const user = await prisma.user.create({ data: { email: `admin-${label}-${tag}@example.test`, firstName: "Admin", lastName: label, password: "unusable", role: "institution_admin",
    institutionMembership: { create: { institutionId: school.id, requestedRole: "institution_admin", emailVerifiedAt: new Date() } } } });
  return { userId: user.id, name: `Admin ${label}`, institutionId: school.id, db: scopeAcademicDatabase(school.id),
    institution: { id: school.id, name: school.name, stage: "SETUP", defaultDomain: root, discoveredDomains: [root], elearningEnabled: true } };
}
const withStage = (admin: SchoolAdmin, value: SchoolAdmin["institution"]["stage"]): SchoolAdmin => ({ ...admin, institution: { ...admin.institution, stage: value } });

before(async () => {
  adminA = await makeAdmin("a", rootA);
  adminB = await makeAdmin("b", rootB);
  dapuA = (await prisma.user.create({ data: { email: `dapu-${tag}@${rootA}`, firstName: "Dapu", lastName: "A", password: "unusable", role: "dapu",
    institutionMembership: { create: { institutionId: adminA.institutionId, requestedRole: "dapu", emailVerifiedAt: new Date() } } } })).id;
});
beforeEach(() => { emails.length = 0; });
after(async () => {
  for (const admin of [adminA, adminB]) {
    const db = admin.db;
    await db.curriculum.deleteMany({});
    await db.semester.deleteMany({});
    await db.academicSession.deleteMany({});
    await db.programme.deleteMany({});
    await db.department.deleteMany({});
    await db.college.deleteMany({});
    await elearningDb.academicWorkspace.deleteMany({ where: { institutionId: admin.institutionId } });
  }
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("overview: counts only this school's people, with waiting staff apart from approved ones", async () => {
  const person = (label: string, role: "student" | "faculty" | "hod", institutionId: string, membership: object = {}, user: object = {}) => prisma.user.create({ data: {
    email: `${label}-${tag}@example.test`, firstName: label, lastName: "Count", password: "unusable", role, ...user,
    institutionMembership: { create: { institutionId, requestedRole: role, emailVerifiedAt: new Date(), ...membership } } } });
  const made = await Promise.all([
    person("student", "student", adminB.institutionId),
    person("student-off", "student", adminB.institutionId, {}, { disabledAt: new Date() }),
    person("student-left", "student", adminB.institutionId, { isActive: false }),
    person("student-elsewhere", "student", adminA.institutionId),
    person("lecturer", "faculty", adminB.institutionId),
    person("old-hod", "hod", adminB.institutionId),
    person("lecturer-waiting", "faculty", adminB.institutionId, { staffStatus: "PENDING" }),
    person("lecturer-refused", "faculty", adminB.institutionId, { staffStatus: "REJECTED" }),
  ]);
  try {
    assert.deepEqual(await overview.countPeople(adminB.institutionId), { students: 1, lecturers: 2, dapu: 0, waiting: 1 });
  } finally {
    await prisma.user.deleteMany({ where: { id: { in: made.map((user) => user.id) } } });
  }
});

it("directories: only this school's approved people, with their academic details, search and pages", async () => {
  const { institutionId, db } = adminB;
  const person = (first: string, last: string, role: "student" | "faculty" | "dapu", school = institutionId, membership: object = {}) => prisma.user.create({ data: {
    email: `${first}-${last}-${tag}@example.test`.toLowerCase(), firstName: first, lastName: last, password: "unusable", role,
    institutionMembership: { create: { institutionId: school, requestedRole: role, emailVerifiedAt: new Date(), ...membership } } } });
  const [ada, elsewhere, hod, lecturer, dapu, waiting, ...many] = await Promise.all([
    person("Ada", "Zulu", "student"), person("Ada", "Elsewhere", "student", adminA.institutionId), person("Hana", "Hod", "faculty"), person("Lola", "Lecturer", "faculty"),
    person("Dayo", "Dapu", "dapu"), person("Wale", "Waiting", "faculty", institutionId, { staffStatus: "PENDING" }),
    ...Array.from({ length: 25 }, (_, index) => person(`Many${String(index).padStart(2, "0")}`, "Student", "student")),
  ]);
  try {
    await elearningDb.academicWorkspace.upsert({ where: { institutionId }, create: { institutionId }, update: {} });
    const college = await db.college.create({ data: { code: "DIR", name: "Directory College" } });
    const department = await db.department.create({ data: { code: "DIR", name: "Directory Department", collegeId: college.id } });
    const programme = await db.programme.create({ data: { code: "DIR", name: "Directory Programme", departmentId: department.id, durationYears: 4 } });
    const session = await db.academicSession.create({ data: { name: "2030/2031" } });
    await db.studentProfile.create({ data: { userId: ada.id, departmentId: department.id, programmeId: programme.id, level: 200, matricNumber: "DIR/001", admissionSessionId: session.id } });
    for (const user of [hod, lecturer]) await db.facultyProfile.create({ data: { userId: user.id, departmentId: department.id } });
    await db.hodProfile.create({ data: { userId: hod.id, departmentId: department.id } });

    const first = await directory.listPeople(adminB, { group: "students" });
    assert.deepEqual([first.total, first.pages, first.people.length], [26, 2, 25]);
    const { joinedAt, ...details } = first.people[0];
    assert.ok(joinedAt);
    assert.deepEqual(details, { id: ada.id, name: "Ada Zulu", email: ada.email, role: "Student", department: "Directory Department", programme: "Directory Programme", level: 200, matricNumber: "DIR/001" });
    // A page past the end is the last page.
    assert.deepEqual((await directory.listPeople(adminB, { group: "students", page: 9 })).people.map((row) => row.name), ["Many24 Student"]);

    const ids = async (group: string, query = "") => (await directory.listPeople(adminB, { group, query })).people.map((row) => row.id);
    assert.deepEqual(await ids("students", "zulu ada"), [ada.id]);
    assert.deepEqual(await ids("students", "dir/001"), [ada.id]);
    assert.deepEqual(await ids("students", "elsewhere"), []);
    assert.deepEqual((await directory.listPeople(adminA, { group: "students", query: "dir/001" })).total, 0);
    assert.deepEqual((await directory.listPeople(adminB, { group: "staff" })).people.map((row) => [row.name, row.role, row.department]),
      [["Dayo Dapu", "DAPU", null], ["Hana Hod", "HOD", "Directory Department"], ["Lola Lecturer", "Lecturer", "Directory Department"]]);
    assert.deepEqual(await ids("lecturers"), [hod.id, lecturer.id]);
    assert.deepEqual(await ids("dapu"), [dapu.id]);
    await assert.rejects(directory.listPeople(adminB, { group: "super_admin" }), /Choose students or staff/);
    // The overview's cards show the same numbers.
    assert.deepEqual(await overview.countPeople(institutionId), { students: 26, lecturers: 2, dapu: 1, waiting: 1 });
  } finally {
    await db.hodProfile.deleteMany({}); await db.facultyProfile.deleteMany({}); await db.studentProfile.deleteMany({});
    await db.academicSession.deleteMany({}); await db.programme.deleteMany({}); await db.department.deleteMany({}); await db.college.deleteMany({});
    await prisma.user.deleteMany({ where: { id: { in: [ada, elsewhere, hod, lecturer, dapu, waiting, ...many].map((user) => user.id) } } });
  }
});

it("email domains: refuses public providers, shared endings and another school's; saves the first time and audits", async () => {
  const valid = { student: `stu.${rootA}`, faculty: `staff.off-record-${tag}.test`, dapu: rootA };
  await assert.rejects(domains.saveDomains(adminA, { ...valid, student: "gmail.com" }), /public email provider/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, faculty: "edu.ng" }), /shared by many organisations/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, dapu: "not a domain" }), /DAPU: enter the part after @/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, student: rootB }), /belongs to another university/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, faculty: `staff.${rootB}` }), /belongs to another university/);
  await assert.rejects(domains.saveDomains(adminA, { student: "", faculty: "", dapu: "" }), /Enter at least one/);
  // One at a time is fine, and so is a domain that isn't on the school's record. Being live makes no difference.
  assert.deepEqual((await domains.saveDomains(adminA, { student: valid.student, faculty: "", dapu: "" })).saved, ["student"]);
  assert.deepEqual(await domains.saveDomains(withStage(adminA, "LIVE"), valid), { domains: valid, saved: ["faculty", "dapu"], requested: [] });
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "INSTITUTION_DOMAINS_SAVED" } }), 2);
  // School B can't claim a domain that belongs to school A, even when it's listed among B's own.
  const sneaky: SchoolAdmin = { ...adminB, institution: { ...adminB.institution, discoveredDomains: [rootB, rootA] } };
  await assert.rejects(domains.saveDomains(sneaky, { student: rootA, faculty: rootB, dapu: rootB }), /belongs to another university/);
});

it("email domains: changing a saved one waits for a super admin, who approves or rejects it once", async () => {
  const boss = { id: `super-${tag}` };
  const before = await domains.readDomains(adminA.institutionId);
  const ask = (faculty: string) => domains.saveDomains(adminA, { ...before, faculty });
  const pending = () => prisma.institutionDomainChange.findFirstOrThrow({ where: { institutionId: adminA.institutionId, status: "PENDING" } });

  // Two admins asking at once make one request, and the saved domain stays in use.
  const race = await Promise.allSettled([ask(`one.${rootA}`), ask(`two.${rootA}`)]);
  assert.equal(race.filter((result) => result.status === "fulfilled").length, 1);
  assert.deepEqual(await domains.readDomains(adminA.institutionId), before);
  assert.equal((await changes.readDomainChanges(adminA.institutionId)).faculty?.status, "PENDING");
  await assert.rejects(ask(`three.${rootA}`), /already waiting for approval/);

  // Another school's admin can't cancel it; this school's can.
  await assert.rejects(changes.cancelDomainChange(adminB, "faculty"), /isn't waiting/);
  const cancelled = await pending();
  await changes.cancelDomainChange(adminA, "faculty");
  await assert.rejects(changes.decideDomainChange(boss, cancelled.id, { action: "approve" }), /already cancelled/);

  await ask(`staff.${rootA}`);
  const rejected = await pending();
  assert.ok((await changes.listDomainChanges()).waiting.some((row) => row.id === rejected.id && row.group === "Lecturers"));
  await assert.rejects(changes.decideDomainChange(boss, rejected.id, { action: "reject", reason: "no" }), /Write the reason/);
  emails.length = 0;
  await changes.decideDomainChange(boss, rejected.id, { action: "reject", reason: "This isn't on your website." });
  assert.equal(emails.length, 1);
  assert.deepEqual(await domains.readDomains(adminA.institutionId), before);
  assert.deepEqual((await changes.readDomainChanges(adminA.institutionId)).faculty, { status: "REJECTED", domain: `staff.${rootA}`, reason: "This isn't on your website." });

  // Someone else took it in the meantime: approving is refused and nothing changes.
  await ask(`late-${tag}.test`);
  const taken = await pending();
  const claim = await prisma.institutionRoleDomain.create({ data: { institutionId: adminB.institutionId, role: "dapu", customDomain: `late-${tag}.test` } });
  await assert.rejects(changes.decideDomainChange(boss, taken.id, { action: "approve" }), /belongs to another university/);
  await prisma.institutionRoleDomain.delete({ where: { id: claim.id } });
  const twice = await Promise.allSettled([changes.decideDomainChange(boss, taken.id, { action: "approve" }), changes.decideDomainChange(boss, taken.id, { action: "approve" })]);
  assert.equal(twice.filter((result) => result.status === "fulfilled").length, 1);
  assert.deepEqual(await domains.readDomains(adminA.institutionId), { ...before, faculty: `late-${tag}.test` });
  assert.equal((await changes.readDomainChanges(adminA.institutionId)).faculty, null);
});

it("structure: codes are unique within a school, the same codes work at another school, renames are audited", async () => {
  const college = await structure.createStructureItem(adminA, { kind: "college", code: "cst", name: "College of Science and Technology" });
  await assert.rejects(structure.createStructureItem(adminA, { kind: "college", code: "CST", name: "Another College" }), /already uses this code or name/);
  await assert.rejects(structure.createStructureItem(adminA, { kind: "department", code: "CIS", name: "Computer Science" }), /Choose the college/);
  // Another school's college is "not found" here.
  const collegeB = await structure.createStructureItem(adminB, { kind: "college", code: "CST", name: "College of Science and Technology" });
  await assert.rejects(structure.createStructureItem(adminA, { kind: "department", code: "CIS", name: "Computer Science", parentId: collegeB.id }), /Choose the college/);
  const department = await structure.createStructureItem(adminA, { kind: "department", code: "CIS", name: "Computer and Information Sciences", parentId: college.id });
  await structure.createStructureItem(adminA, { kind: "programme", code: "CSC", name: "Computer Science", parentId: department.id });
  const renamed = await structure.renameStructureItem(adminA, { kind: "department", id: department.id, name: "Computing" });
  assert.equal(renamed.name, "Computing");
  await assert.rejects(structure.renameStructureItem(adminB, { kind: "department", id: department.id, name: "Taken over" }), /wasn't found/);
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "DEPARTMENT_RENAMED", targetId: department.id } }), 1);
  const listed = await structure.readStructure(adminB);
  assert.deepEqual(listed.colleges.map((item) => item.id), [collegeB.id]);
});

it("CSV: preview changes nothing; an error anywhere saves nothing; uploading again updates by code and never deletes", async () => {
  const header = "college code,college,department code,department,programme code,programme";
  const file = [header,
    "CST,College of Science and Technology,CIS,Computing,MIS,Management Information Systems",
    "CST,College of Science and Technology,EIE,Electrical and Information Engineering,EEE,Electrical Engineering",
    "COE,College of Engineering,MCE,Mechanical Engineering,MEC,Mechanical Engineering"].join("\n");
  const preview = await csvImport.previewStructureCsv(adminA, { csv: file });
  assert.deepEqual(preview.errors, []);
  assert.equal(await adminA.db.programme.count({ where: { code: "MIS" } }), 0, "preview saves nothing");
  assert.deepEqual(preview.programmes.map((item) => item.change), ["new", "new", "new"]);

  // A name clash on the last row: nothing from the file is saved.
  const clash = `${file}\nCST,College of Science and Technology,CIS,Computing,CSX,Computer Science`;
  const refused = await csvImport.previewStructureCsv(adminA, { csv: clash });
  assert.equal(refused.errors.length, 1);
  assert.equal(refused.errors[0].line, 5);
  await assert.rejects(csvImport.saveStructureCsv(adminA, { csv: clash }), /1 error/);
  assert.equal(await adminA.db.programme.count({ where: { code: { in: ["MIS", "EEE", "MEC"] } } }), 0);

  const saved = await csvImport.saveStructureCsv(adminA, { csv: file });
  // CST and CIS (renamed "Computing") were typed in earlier with these names: 1 college, 2 departments and 3 programmes are new.
  assert.deepEqual(saved.totals, { new: 6, updated: 0, unchanged: 2 });
  assert.equal(await adminA.db.programme.count(), 4, "CSC typed in earlier is kept");

  const again = await csvImport.saveStructureCsv(adminA, { csv: file.replace("Management Information Systems", "Information Systems") });
  assert.equal(again.totals.updated, 1);
  assert.equal((await adminA.db.programme.findFirstOrThrow({ where: { code: "MIS" } })).name, "Information Systems");
  assert.equal(await adminA.db.programme.count(), 4, "no duplicates, nothing deleted");
  assert.equal(await adminB.db.programme.count(), 0, "school B sees none of it");
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "STRUCTURE_CSV_IMPORTED" } }), 2);
});

it("semester names: 1 to 4, different, saved in order", async () => {
  await assert.rejects(semesters.setSemesterNames(adminA, { names: [] }), /1 to 4 semester names/);
  await assert.rejects(semesters.setSemesterNames(adminA, { names: ["Alpha", "alpha"] }), /different name/);
  await assert.rejects(semesters.setSemesterNames(adminA, { names: ["A"] }), /2 to 40 characters/);
  assert.deepEqual(await semesters.setSemesterNames(adminA, { names: [" Alpha ", "Omega"] }), ["Alpha", "Omega"]);
  assert.deepEqual((await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId: adminA.institutionId } })).semesterNames, ["Alpha", "Omega"]);
});

it("stage: staff sign-up opens only when the checklist is complete, and opens the workspace; students need published courses", async () => {
  await assert.rejects(stage.advanceStage(adminB, { to: "STAFF_OPEN" }), /Finish every item/);
  const checklist = await stage.readChecklist(adminA);
  assert.deepEqual(checklist.items.filter((item) => !item.done).map((item) => item.key), []);
  await assert.rejects(stage.advanceStage(adminA, { to: "LIVE" }), /published the courses|already open|isn't open yet/);
  await stage.advanceStage(adminA, { to: "STAFF_OPEN" });
  assert.equal((await prisma.institution.findUniqueOrThrow({ where: { id: adminA.institutionId } })).stage, "STAFF_OPEN");
  assert.equal((await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId: adminA.institutionId } })).isReady, true);
  await assert.rejects(stage.advanceStage(withStage(adminA, "STAFF_OPEN"), { to: "STAFF_OPEN" }), /already open/);

  const staffOpen = withStage(adminA, "STAFF_OPEN");
  await assert.rejects(stage.advanceStage(staffOpen, { to: "LIVE" }), /published the courses/);
  const session = await adminA.db.academicSession.create({ data: { name: "2026/2027" } });
  const semester = await adminA.db.semester.create({ data: { academicSessionId: session.id, name: "Alpha", sequence: 1, startDate: new Date("2026-09-01"), endDate: new Date("2027-01-31") } });
  const programme = await adminA.db.programme.findFirstOrThrow({ where: { code: "CSC" } });
  await adminA.db.curriculum.create({ data: { programmeId: programme.id, academicSessionId: session.id, semesterId: semester.id, name: "CSC 100 level", status: "PUBLISHED", createdByUserId: dapuA, publishedAt: new Date() } });
  await stage.advanceStage(staffOpen, { to: "LIVE" });
  assert.equal((await prisma.institution.findUniqueOrThrow({ where: { id: adminA.institutionId } })).stage, "LIVE");
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "INSTITUTION_STAGE_CHANGED" } }), 2);
});

it("admins: invite with a one-time link; refuses school addresses and existing accounts; resend only before the password is set", async () => {
  await assert.rejects(admins.inviteAdmin(adminA, { email: `ict@staff.${rootA}`, firstName: "Ict", lastName: "Staff" }), /isn't a university address/);
  await assert.rejects(admins.inviteAdmin(adminA, { email: `admin-b-${tag}@example.test`, firstName: "Taken", lastName: "Email" }), /already has an AkadVerse account/);
  const invited = await admins.inviteAdmin(adminA, { email: `second-${tag}@example.test`, firstName: "Second", lastName: "Admin" });
  assert.ok(invited.devLink);
  assert.ok(emails.some((email) => email.to === `second-${tag}@example.test` && email.type === "admin_invite"));
  let list = await admins.listAdmins(adminA);
  assert.equal(list.find((item) => item.id === invited.invited)?.status, "invited");
  assert.ok(!(await admins.listAdmins(adminB)).some((item) => item.id === invited.invited), "school B doesn't see school A's admins");

  const resent = await admins.resendInvite(adminA, invited.invited);
  await assert.rejects(links.inspectAccountLink(new URL(invited.devLink!).searchParams.get("token")), /invalid or has expired/);
  await links.consumeAccountLink(new URL(resent.devLink!).searchParams.get("token"), "a-strong-test-passphrase");
  list = await admins.listAdmins(adminA);
  assert.equal(list.find((item) => item.id === invited.invited)?.status, "active");
  await assert.rejects(admins.resendInvite(adminA, invited.invited), /already set a password/);
  await assert.rejects(admins.resendInvite(adminB, invited.invited), /Admin not found/);
});

it("admins: never yourself, never the last active admin, and two admins removing each other can't both succeed", async () => {
  await assert.rejects(admins.removeAdmin(adminB, adminB.userId), /can't remove yourself/);
  const second = (await prisma.user.findUniqueOrThrow({ where: { email: `second-${tag}@example.test` } })).id;
  const secondAdmin: SchoolAdmin = { ...adminA, userId: second };
  const results = await Promise.allSettled([admins.removeAdmin(adminA, second), admins.removeAdmin(secondAdmin, adminA.userId)]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  const remaining = await prisma.user.count({ where: { role: "institution_admin", disabledAt: null, institutionMembership: { is: { institutionId: adminA.institutionId, isActive: true } } } });
  assert.equal(remaining, 1, "exactly one admin is left");
  const removed = await prisma.user.findFirstOrThrow({ where: { id: { in: [second, adminA.userId] }, disabledAt: { not: null } } });
  assert.ok(removed.sessionsRevokedAt, "the removed admin is signed out");
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "INSTITUTION_ADMIN_REMOVED" } }), 1);
  // The admin left can't remove a removed admin again, and isn't removable by anyone else at another school.
  const survivor = removed.id === second ? adminA : secondAdmin;
  await assert.rejects(admins.removeAdmin(survivor, removed.id), /already removed/);
  await assert.rejects(admins.removeAdmin(adminB, survivor.userId), /Admin not found/);
});

it("audit log: this school's changes only, in plain words, without AkadVerse staff names, by category and page", async () => {
  const { institutionId, userId } = adminB;
  const log = (action: string, extra: object = {}, school = institutionId) => prisma.adminActionLog.create({ data: { adminId: userId, actorRole: "institution_admin", institutionId: school, action, targetType: "Institution", targetId: school, ...extra } });
  await prisma.adminActionLog.deleteMany({ where: { institutionId } });
  try {
    await log("SEMESTER_NAMES_SAVED", { after: ["Alpha", "Omega"], createdAt: new Date("2026-01-01") });
    await log("INSTITUTION_MODULES_CHANGED", { adminId: "a-super-admin", actorRole: "super_admin", before: { elearningEnabled: false, marketplaceEnabled: true }, after: { elearningEnabled: true, marketplaceEnabled: true }, createdAt: new Date("2026-01-02") });
    await log("STAFF_REJECTED", { targetType: "User", targetId: dapuA, message: "Not a member of staff.", after: { role: "dapu" }, createdAt: new Date("2026-01-03") });
    await log("SOMETHING_NEW", { message: "internal", createdAt: new Date("2026-01-04") });
    const { items, total } = await auditLog.listAuditLog(adminB, {});
    assert.equal(total, 4);
    assert.deepEqual(items.map(({ what, detail, who, role }) => [what, detail, who, role]), [
      ["Something new", null, "Admin b", "Admin"],
      // dapuA belongs to school A, so school B doesn't see the name.
      ["Rejected a former account as DAPU", "Not a member of staff.", "Admin b", "Admin"],
      ["Changed which AkadVerse modules are on", "E-Learning turned on", "AkadVerse", null],
      ["Saved the semester names", "Alpha, Omega", "Admin b", "Admin"],
    ]);
    assert.ok((await auditLog.listAuditLog(adminA, {})).items.every((item) => items.every((other) => other.id !== item.id)));
    assert.deepEqual((await auditLog.listAuditLog(adminB, { category: "people" })).items.map((item) => item.id), [items[1].id]);
    await assert.rejects(auditLog.listAuditLog(adminB, { category: "constructor" }), /Choose which changes/);
    await Promise.all(Array.from({ length: 22 }, () => log("DEPARTMENT_MERGE_CANCELLED")));
    const second = await auditLog.listAuditLog(adminB, { page: 2 });
    assert.deepEqual([second.total, second.pages, second.items.map((item) => item.what)], [26, 2, ["Saved the semester names"]]);
  } finally { await prisma.adminActionLog.deleteMany({ where: { institutionId } }); }
});

it("notifications: everything stays until this admin clears it, for them only", async () => {
  const admin = await makeAdmin("bell", testDomain("root-bell", tag));
  const { institutionId, userId } = admin;
  const member = (role: "institution_admin" | "dapu", first: string) => prisma.user.create({ data: { email: `${first}-bell-${tag}@example.test`.toLowerCase(), firstName: first, lastName: "Bell", password: "unusable", role,
    institutionMembership: { create: { institutionId, requestedRole: role, emailVerifiedAt: new Date(), staffStatus: role === "dapu" ? "PENDING" : "APPROVED" } } } });
  const colleague: SchoolAdmin = { ...admin, userId: (await member("institution_admin", "Colleague")).id };
  const waiting = await member("dapu", "Waiting");
  const start = Date.now();
  const log = (adminId: string, after: string[], minutes: number) => prisma.adminActionLog.create({ data: { adminId, actorRole: "institution_admin", institutionId, action: "SEMESTER_NAMES_SAVED", targetType: "Institution", targetId: institutionId, after, createdAt: new Date(start + minutes * 60_000) } });
  try {
    await log(userId, ["Before joining"], -600);
    const own = await log(userId, ["Alpha"], 1);
    const other = await log(colleague.userId, ["Omega"], 2);
    const shown = async (as = admin) => (await bell.listNotifications(as)).items.map(({ title, detail, who }) => [title, detail, who]);
    const staffRow = ["Waiting Bell is waiting for approval", null, "DAPU"];
    assert.deepEqual(await shown(), [staffRow, ["Saved the semester names", "Omega", "Colleague Bell"], ["Saved the semester names", "Alpha", "You"]]);
    assert.equal((await bell.listNotifications(admin)).count, 2, "their own change isn't counted on the bell");

    await bell.clearNotification(admin, other.id);
    await bell.clearNotification(admin, other.id);
    assert.deepEqual(await shown(), [staffRow, ["Saved the semester names", "Alpha", "You"]]);
    assert.equal((await shown(colleague)).length, 3, "a colleague still has all of them");
    await assert.rejects(bell.clearNotification(adminB, own.id), /not found/);
    await assert.rejects(bell.clearNotification(adminB, `staff:${waiting.id}`), /not found/);

    await assert.rejects(bell.clearNotifications(admin, "whenever"), /Refresh the page/);
    // Clear all hides what was shown, and not a change made after that. Times here are in the past so none is "later than now".
    await prisma.institutionMembership.updateMany({ where: { institutionId }, data: { createdAt: new Date(start - 300 * 60_000) } });
    await prisma.adminActionLog.update({ where: { id: own.id }, data: { createdAt: new Date(start - 200 * 60_000) } });
    await log(colleague.userId, ["Arrived since"], -100);
    await bell.clearNotifications(admin, new Date(start - 200 * 60_000).toISOString());
    assert.deepEqual(await shown(), [["Saved the semester names", "Arrived since", "Colleague Bell"]]);
    assert.equal((await shown(colleague)).length, 4);
    assert.equal(await prisma.institutionMembership.count({ where: { userId: waiting.id, staffStatus: "PENDING" } }), 1, "clearing never decides a sign-up");
  } finally { await prisma.adminActionLog.deleteMany({ where: { institutionId } }); }
});

it("configuration: name and website are checked, kept unique and audited", async () => {
  const save = (input: object) => settings.saveSettings(adminB, { action: "details", ...input });
  const before = (await settings.readSettings(adminB)).details;
  await assert.rejects(save({ name: "X", website: "" }), /3 to 200 characters/);
  await assert.rejects(save({ name: before.name, website: "javascript:alert(1)" }), /website/);
  await assert.rejects(save({ name: adminA.institution.name.toUpperCase(), website: "" }), /already uses this name/);
  const { details } = await save({ name: `  ${before.name}  Renamed `, website: "school.test" });
  assert.deepEqual([details.name, details.website], [`${before.name} Renamed`, "https://school.test/"]);
  assert.match((await auditLog.listAuditLog(adminB, { category: "setup" })).items[0].detail ?? "", /Renamed · Website: https:\/\/school\.test/);
  assert.notEqual((await settings.readSettings(adminA)).details.website, "https://school.test/");
  await save({ name: before.name, website: "" });
});

it("configuration: a logo must be this school's own finished upload; a new one replaces the old file", async () => {
  const upload = async (admin: SchoolAdmin, size = 1000) => { const { path } = await settings.logoUploadUrl(admin, { mimeType: "image/png", size: 1000 }) as { path: string }; files.set(path, size); return path; };
  const save = (path: unknown) => settings.saveSettings(adminB, { action: "logo", path });
  await assert.rejects(settings.logoUploadUrl(adminB, { mimeType: "image/svg+xml", size: 1000 }), /PNG or JPG/);
  await assert.rejects(settings.logoUploadUrl(adminB, { mimeType: "image/png", size: 3 * 1024 * 1024 }), /2 MB/);
  await assert.rejects(save(await upload(adminA)), /Upload the logo again/);
  await assert.rejects(save(`schools/${adminB.institutionId}/../${adminA.institutionId}/logo.png`), /Upload the logo again/);
  await assert.rejects(save(await upload(adminB, 3 * 1024 * 1024)), /larger than 2 MB/);
  await assert.rejects(settings.logoLink(adminB), /no logo/);
  const first = await upload(adminB), second = await upload(adminB);
  assert.ok((await save(first)).details.logo);
  await save(second);
  assert.deepEqual([files.has(first), files.has(second)], [false, true]);
  assert.equal((await settings.logoLink(adminB)).url, `https://files.test/${second}`);
  assert.equal((await save(null)).details.logo, null);
  assert.equal(files.has(second), false);
});

it("configuration: admins switch E-Learning and Productivity, never Marketplace; after setup E-Learning needs a finished checklist and opens the workspace", async () => {
  const set = (admin: SchoolAdmin, name: string, on: boolean) => settings.saveSettings(admin, { action: "module", module: name, on });
  await assert.rejects(set(adminB, "marketplace", true), /Only AkadVerse/);
  assert.equal((await set(adminB, "productivity", false)).modules.productivity, false);
  await set(adminB, "productivity", true);
  await prisma.institution.update({ where: { id: adminB.institutionId }, data: { stage: "LIVE", elearningEnabled: false } });
  const live = withStage(adminB, "LIVE");
  try {
    await assert.rejects(set(live, "elearning", true), /Finish every setup step/);
    assert.equal((await settings.readSettings(live)).modules.elearning, false);
    // School A finished its checklist in the tests above; it is live, with E-Learning off and its workspace closed.
    const { institutionId } = adminA;
    const was = await prisma.institution.findUniqueOrThrow({ where: { id: institutionId }, select: { stage: true, elearningEnabled: true } });
    await prisma.institution.update({ where: { id: institutionId }, data: { stage: "LIVE", elearningEnabled: false } });
    await elearningDb.academicWorkspace.update({ where: { institutionId }, data: { isReady: false } });
    assert.equal((await set(withStage(adminA, "LIVE"), "elearning", true)).modules.elearning, true);
    assert.equal((await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId } })).isReady, true);
    await prisma.institution.update({ where: { id: institutionId }, data: was });
  } finally { await prisma.institution.update({ where: { id: adminB.institutionId }, data: { stage: "SETUP", elearningEnabled: true } }); }
});

it("configuration: an admin who turns off staff emails gets none; the others still do", async () => {
  // Two fresh admins: adminA may have been removed by the test where two admins remove each other.
  const fresh = (label: string) => prisma.user.create({ data: { email: `${label}-admin-${tag}@example.test`, firstName: label, lastName: "Admin", password: "unusable", role: "institution_admin",
    institutionMembership: { create: { institutionId: adminA.institutionId, requestedRole: "institution_admin", emailVerifiedAt: new Date() } } } });
  const [mine, other] = [await fresh("mine"), await fresh("other")];
  const me = mine.email;
  const told = async () => { emails.length = 0; await notifications.notifyStaffReviewers(adminA.institutionId, dapuA, "dapu", null); return emails.map((email) => email.to); };
  const both = await told();
  assert.ok(both.includes(me) && both.includes(other.email));
  assert.equal((await settings.saveSettings({ ...adminA, userId: mine.id }, { action: "emails", staffWaiting: false })).emails.staffWaiting, false);
  const after = await told();
  assert.ok(!after.includes(me) && after.includes(other.email));
});
