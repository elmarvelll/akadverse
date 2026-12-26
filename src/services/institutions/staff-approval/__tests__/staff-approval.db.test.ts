import "@tests/helpers/env";
import { after, before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const emails: { to: string; type: string; html: string }[] = [];
mock.module("@/services/marketplace/notifications/email-outbox", {
  namedExports: {
    MAX_EMAIL_ATTEMPTS: 8,
    enqueueEmail: async (email: { to: string; type: string; html: string }) => { emails.push(email); return `outbox-${emails.length}`; },
    deliverEmail: async () => "sent", deliverEmails: async () => {}, nextRetryDelayMs: () => 1000, runEmailRetrySweep: async () => ({}),
  },
});

let service: typeof import("@/services/institutions/staff-approval/staff-approval.service");
let notifications: typeof import("@/services/institutions/staff-approval/notifications");
let tenancy: typeof import("@/services/e-learning/tenancy/database");
let responsibilities: typeof import("@/services/e-learning/tenancy/responsibilities");
const tag = testTag();
let a: Awaited<ReturnType<typeof staffSchool>>, b: Awaited<ReturnType<typeof staffSchool>>;
let adminA: string, adminB: string, hodA: string;

before(async () => {
  service = await import("@/services/institutions/staff-approval/staff-approval.service");
  notifications = await import("@/services/institutions/staff-approval/notifications");
  tenancy = await import("@/services/e-learning/tenancy/database");
  responsibilities = await import("@/services/e-learning/tenancy/responsibilities");
  a = await staffSchool(tag, "a");
  b = await staffSchool(tag, "b");
  adminA = await a.member("institution_admin", "APPROVED");
  adminB = await b.member("institution_admin", "APPROVED");
  // Arts has a HOD (an approved lecturer of Arts with the appointment); Science has none.
  hodA = await a.member("faculty", "APPROVED", a.arts.id);
  await a.db.hodProfile.create({ data: { userId: hodA, departmentId: a.arts.id } });
});
beforeEach(() => { emails.length = 0; });
after(async () => {
  await cleanStaffSchool(a.institution.id);
  await cleanStaffSchool(b.institution.id);
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

const asAdmin = (userId: string, institutionId: string) => ({ kind: "admin" as const, userId, institutionId });
const asHod = () => ({ kind: "hod" as const, userId: hodA, institutionId: a.institution.id });
const statusOf = async (userId: string) => (await prisma.institutionMembership.findUniqueOrThrow({ where: { userId } })).staffStatus;

it("pending staff can't use E-Learning, and an approved lecturer can", async () => {
  const lecturer = await a.member("faculty", "PENDING", a.science.id);
  await assert.rejects(tenancy.verifiedAcademicSchool(lecturer, "faculty"), /waiting for approval/);
  await service.decideStaff(asAdmin(adminA, a.institution.id), lecturer, { action: "approve" });
  assert.equal((await tenancy.verifiedAcademicSchool(lecturer, "faculty")).institutionId, a.institution.id);
  assert.equal(responsibilities.staffAwaitingApproval({ role: "faculty", institutionMembership: { institutionId: a.institution.id, isActive: true, staffStatus: "PENDING" } }), true);
  assert.equal(responsibilities.staffAwaitingApproval({ role: "student", institutionMembership: { institutionId: a.institution.id, isActive: true, staffStatus: "PENDING" } }), false);
});

it("the institution admin approves DAPU and lecturers of departments with no HOD, and is emailed about them", async () => {
  const dapu = await a.member("dapu", "PENDING");
  const science = await a.member("faculty", "PENDING", a.science.id);
  const arts = await a.member("faculty", "PENDING", a.arts.id);
  await notifications.notifyStaffReviewers(a.institution.id, science, "faculty", a.science.id);
  await notifications.notifyStaffReviewers(a.institution.id, arts, "faculty", a.arts.id);
  const adminEmail = (await prisma.user.findUniqueOrThrow({ where: { id: adminA } })).email;
  const hodEmail = (await prisma.user.findUniqueOrThrow({ where: { id: hodA } })).email;
  assert.ok(emails.some((email) => email.to === adminEmail && email.type === "staff_waiting"), "no HOD in Science: the admins are told");
  assert.ok(emails.some((email) => email.to === hodEmail && email.type === "staff_waiting"), "Arts has a HOD: the HOD is told");

  const { pending } = await service.listPendingStaff(asAdmin(adminA, a.institution.id));
  const row = (id: string) => pending.find((item) => item.userId === id);
  assert.equal(row(dapu)?.canDecide, true);
  assert.equal(row(science)?.canDecide, true);
  assert.equal(row(arts)?.canDecide, false);

  await service.decideStaff(asAdmin(adminA, a.institution.id), dapu, { action: "approve" });
  await service.decideStaff(asAdmin(adminA, a.institution.id), science, { action: "approve" });
  await assert.rejects(service.decideStaff(asAdmin(adminA, a.institution.id), arts, { action: "approve" }), /has a HOD now/);
  assert.equal(await statusOf(dapu), "APPROVED");
  assert.equal(await statusOf(arts), "PENDING");
  assert.ok(emails.some((email) => email.type === "staff_approved"));
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: a.institution.id, action: "STAFF_APPROVED", targetId: { in: [dapu, science] } } }), 2);
});

it("the HOD approves lecturers of their own department only", async () => {
  const arts = await a.member("faculty", "PENDING", a.arts.id);
  const science = await a.member("faculty", "PENDING", a.science.id);
  const { pending, department } = await service.listPendingStaff(asHod());
  assert.equal(department?.id, a.arts.id);
  assert.ok(pending.some((item) => item.userId === arts));
  assert.ok(!pending.some((item) => item.userId === science), "another department's lecturer isn't listed");
  await assert.rejects(service.decideStaff(asHod(), science, { action: "approve" }), /Applicant not found/);
  await service.decideStaff(asHod(), arts, { action: "approve" });
  assert.equal(await statusOf(arts), "APPROVED");
  const log = await prisma.adminActionLog.findFirstOrThrow({ where: { targetId: arts, action: "STAFF_APPROVED" } });
  assert.equal(log.adminId, hodA);
  assert.equal(log.actorRole, "hod");
});

it("another school's admin can't see or decide this school's applicants", async () => {
  const lecturer = await a.member("faculty", "PENDING", a.science.id);
  assert.ok(!(await service.listPendingStaff(asAdmin(adminB, b.institution.id))).pending.some((item) => item.userId === lecturer));
  await assert.rejects(service.decideStaff(asAdmin(adminB, b.institution.id), lecturer, { action: "approve" }), /Applicant not found/);
  assert.equal(await statusOf(lecturer), "PENDING");
});

it("rejecting needs a reason the applicant reads; a decision is final; two reviewers at once: one wins", async () => {
  const lecturer = await a.member("faculty", "PENDING", a.science.id);
  await assert.rejects(service.decideStaff(asAdmin(adminA, a.institution.id), lecturer, { action: "reject", reason: "no" }), /reason/);
  await service.decideStaff(asAdmin(adminA, a.institution.id), lecturer, { action: "reject", reason: "Not on our staff list." });
  assert.equal(await statusOf(lecturer), "REJECTED");
  assert.ok(emails.some((email) => email.type === "staff_rejected" && email.html.includes("Not on our staff list.")));
  assert.deepEqual((await service.myStaffStatus(lecturer))?.reason, "Not on our staff list.");
  await assert.rejects(tenancy.verifiedAcademicSchool(lecturer, "faculty"), /wasn't approved/);
  await assert.rejects(service.decideStaff(asAdmin(adminA, a.institution.id), lecturer, { action: "approve" }), /already rejected/);

  const raced = await a.member("dapu", "PENDING");
  const secondAdmin = await a.member("institution_admin", "APPROVED");
  const results = await Promise.allSettled([
    service.decideStaff(asAdmin(adminA, a.institution.id), raced, { action: "approve" }),
    service.decideStaff(asAdmin(secondAdmin, a.institution.id), raced, { action: "reject", reason: "Rejected by the other admin." }),
  ]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: raced, action: { in: ["STAFF_APPROVED", "STAFF_REJECTED"] } } }), 1);
  const history = await service.staffReviewHistory(asAdmin(adminA, a.institution.id));
  assert.ok(history.some((item) => item.reason === "Not on our staff list." && item.decision === "rejected"));
});

it("an appointed, approved lecturer's session acts as HOD; unapproved or unappointed ones don't", async () => {
  const source = async (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, select: { id: true, role: true, institutionMembership: { select: { institutionId: true, isActive: true, staffStatus: true } } } });
  assert.equal(await responsibilities.sessionRole(await source(hodA)), "hod");
  assert.equal((await tenancy.verifiedAcademicSchool(hodA, "hod")).role, "hod");
  const plain = await a.member("faculty", "APPROVED", a.science.id);
  assert.equal(await responsibilities.sessionRole(await source(plain)), "faculty");
  await assert.rejects(tenancy.verifiedAcademicSchool(plain, "hod"), /permissions changed/);
  // A HOD profile on a lecturer who isn't approved doesn't make them HOD.
  const unapproved = await a.member("faculty", "PENDING", a.science.id);
  await a.db.hodProfile.create({ data: { userId: unapproved, departmentId: a.science.id } });
  assert.equal(await responsibilities.sessionRole(await source(unapproved)), "faculty");
  await a.db.hodProfile.deleteMany({ where: { userId: unapproved } });
});
