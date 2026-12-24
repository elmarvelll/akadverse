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

let domains: typeof import("@/services/institutions/school-admin/domains.service");
let structure: typeof import("@/services/institutions/school-admin/structure.service");
let csvImport: typeof import("@/services/institutions/school-admin/structure-import.service");
let semesters: typeof import("@/services/institutions/school-admin/semesters.service");
let admins: typeof import("@/services/institutions/school-admin/admins.service");
let stage: typeof import("@/services/institutions/school-admin/stage.service");
let links: typeof import("@/services/institutions/onboarding/account-links");
before(async () => {
  domains = await import("@/services/institutions/school-admin/domains.service");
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
  return { userId: user.id, institutionId: school.id, db: scopeAcademicDatabase(school.id),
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

it("email domains: refuses public providers, other domains and another school's domain; saves and audits", async () => {
  const valid = { student: `stu.${rootA}`, faculty: rootA, dapu: rootA };
  await assert.rejects(domains.saveDomains(adminA, { ...valid, student: "gmail.com" }), /public email provider/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, faculty: "elsewhere.test" }), /isn't one of your university's domains/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, dapu: "not a domain" }), /DAPU: enter the part after @/);
  await assert.rejects(domains.saveDomains(adminA, { ...valid, student: rootB }), /isn't one of your university's domains/);
  assert.deepEqual(await domains.saveDomains(adminA, valid), valid);
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: adminA.institutionId, action: "INSTITUTION_DOMAINS_SAVED" } }), 1);
  // School B can't claim a domain that belongs to school A, even when it's listed among B's own.
  const sneaky: SchoolAdmin = { ...adminB, institution: { ...adminB.institution, discoveredDomains: [rootB, rootA] } };
  await assert.rejects(domains.saveDomains(sneaky, { student: rootA, faculty: rootB, dapu: rootB }), /belongs to another university/);
  await assert.rejects(domains.saveDomains(withStage(adminA, "LIVE"), valid), /only be changed by AkadVerse/);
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
