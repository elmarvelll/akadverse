import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { registrationInstitution, requireAcademicMembership, saveVerifiedMembership } from "@/services/institutions/access";
import { startStaffSignup } from "@/services/auth/staff-signup/start-staff-signup";
import { verifyStaffSignup } from "@/services/auth/staff-signup/verify-staff-signup";
import { startStudentSignup } from "@/services/auth/student-signup/start-student-signup";
import { verifyStudentSignup } from "@/services/auth/student-signup/verify-student-signup";
import { getStudentSignupOptions } from "@/services/auth/student-signup/get-signup-options";
import { elearningDb } from "@/lib/database/elearning";
import { createTestInstitution, removeTestData, testDomain, testInstitutionData, testTag } from "@tests/helpers/institution-fixtures";

// Per-run synthetic password; never a service credential.
const fixturePassword = randomBytes(24).toString("base64url");
const tag = testTag();
// Two fake tenants: A (has a discovered domain) and B.
let universityA: string, universityB: string, studentId: string;
const domain = testDomain("university-a", tag);
const studentInput = (institutionId: string, localPart: string) => ({ institutionId, localPart, firstName: "Synthetic", lastName: "Student", password: fixturePassword, matricNumber: "", collegeId: "", departmentId: "", programmeId: "", level: 0 });
before(async () => {
  universityA = (await createTestInstitution(tag, "A", { defaultDomain: domain, discoveredDomains: [domain], approvedAt: new Date() })).id;
  universityB = (await createTestInstitution(tag, "B")).id;
});
after(async () => {
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("stores two independent tenants and refuses direct academic access to both until isolation is certified", async () => {
  const user = await prisma.user.create({ data: { email: `existing-${tag}@${domain}`, firstName: "Test", lastName: "User", password: "preserved-hash", role: "student" } });
  studentId = user.id;
  await saveVerifiedMembership(user.id, universityA, "student");
  await saveVerifiedMembership(user.id, universityA, "student");
  assert.equal(await prisma.institutionMembership.count({ where: { userId: user.id } }), 1);
  await assert.rejects(saveVerifiedMembership(user.id, universityB, "student"));
  await assert.rejects(requireAcademicMembership(user.id, "student"));
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).password, "preserved-hash");
});
it("fresh guards revoke suspended tenants and changed roles even when a caller holds an old session", async () => {
  await prisma.institution.update({ where: { id: universityA }, data: { elearningEnabled: true } });
  await requireAcademicMembership(studentId, "student");
  await prisma.institution.update({ where: { id: universityA }, data: { isActive: false } });
  await assert.rejects(requireAcademicMembership(studentId, "student"));
  await assert.rejects(registrationInstitution(universityA, "student"));
  await prisma.institution.update({ where: { id: universityA }, data: { isActive: true } });
  await prisma.user.update({ where: { id: studentId }, data: { role: "hod" } });
  await assert.rejects(requireAcademicMembership(studentId, "student"));
  await prisma.user.update({ where: { id: studentId }, data: { role: "student" } });
  await prisma.institution.update({ where: { id: universityA }, data: { elearningEnabled: false } });
});
it("uses database compound constraints for concurrent role-domain saves and per-role fallback", async () => {
  const writes = Array.from({ length: 5 }, () => prisma.institutionRoleDomain.upsert({ where: { institutionId_role: { institutionId: universityA, role: "student" } }, create: { institutionId: universityA, role: "student", customDomain: testDomain("student", tag) }, update: { customDomain: testDomain("student", tag) } }));
  await Promise.all(writes);
  assert.equal(await prisma.institutionRoleDomain.count({ where: { institutionId: universityA, role: "student" } }), 1);
  assert.equal((await registrationInstitution(universityA, "student")).domain, testDomain("student", tag));
  assert.equal((await registrationInstitution(universityA, "faculty")).domain, domain);
  await prisma.institutionRoleDomain.deleteMany({ where: { institutionId: universityA, role: "student" } });
  assert.equal((await registrationInstitution(universityA, "student")).domain, domain);
});
it("requires OTP before new-tenant membership, rejects wrong codes and exposes no legacy academic options", async () => {
  let code = "";
  const input = studentInput(universityB, `new-${tag}`);
  const pending = await startStudentSignup(input, async (_email, otp) => { code = otp; });
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0);
  await assert.rejects(verifyStudentSignup(pending.pendingId, code === "000000" ? "111111" : "000000"));
  const result = await verifyStudentSignup(pending.pendingId, code);
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: result.userId } });
  assert.equal(member.institutionId, universityB); assert.ok(member.emailVerifiedAt);
  assert.equal(await elearningDb.studentProfile.count({ where: { userId: result.userId } }), 0);
  const options = await getStudentSignupOptions(universityB);
  assert.deepEqual(options.colleges, []);
  await assert.rejects(requireAcademicMembership(result.userId, "student"));
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
});
it("staff OTP refuses HOD, and a lecturer waits for approval as a lecturer with no student or staff access", async () => {
  await assert.rejects(startStaffSignup({ institutionId: universityB, localPart: `hod-${tag}`, accountType: "hod", firstName: "Synthetic", lastName: "Staff", password: fixturePassword }, async () => {}), /Choose Lecturer or DAPU/);
  let code = "";
  const pending = await startStaffSignup({ institutionId: universityB, localPart: `staff-${tag}`, accountType: "faculty", firstName: "Synthetic", lastName: "Staff", password: fixturePassword }, async (_email, otp) => { code = otp; });
  const result = await verifyStaffSignup(pending.pendingId, code);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: result.userId } })).role, "faculty");
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: result.userId } });
  assert.equal(member.requestedRole, "faculty"); assert.equal(member.institutionId, universityB); assert.equal(member.staffStatus, "PENDING");
  assert.equal(await elearningDb.hodProfile.count({ where: { userId: result.userId } }), 0);
  await assert.rejects(requireAcademicMembership(result.userId, "student"));
  await assert.rejects(requireAcademicMembership(result.userId, "faculty"));
});
it("rejects missing, unapproved, suspended and tampered institution choices before emailing", async () => {
  let sent = 0;
  const send = async () => { sent++; };
  await assert.rejects(startStudentSignup(studentInput("missing", "fake"), send));
  await prisma.institution.update({ where: { id: universityB }, data: { isApproved: false } });
  await assert.rejects(startStudentSignup(studentInput(universityB, "fake"), send));
  await prisma.institution.update({ where: { id: universityB }, data: { isApproved: true, isActive: false } });
  await assert.rejects(startStudentSignup(studentInput(universityB, "fake"), send));
  await prisma.institution.update({ where: { id: universityB }, data: { isActive: true } });
  await assert.rejects(startStudentSignup(studentInput(universityB, "fake@evil.test"), send));
  assert.equal(sent, 0);
});
it("revalidates domain and institution status after OTP issuance", async () => {
  let code = "";
  const pending = await startStudentSignup(studentInput(universityB, `changed-${tag}`), async (_email, otp) => { code = otp; });
  await prisma.institutionRoleDomain.create({ data: { institutionId: universityB, role: "student", customDomain: testDomain("changed", tag) } });
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0);
});
it("concurrent duplicate approvals cannot bypass the stable identity constraint", async () => {
  const data = testInstitutionData(tag, "Concurrent", { defaultDomain: domain });
  const results = await Promise.allSettled([prisma.institution.create({ data }), prisma.institution.create({ data })]);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
});
it("credentials and Google preserve existing verified identities across domain changes; JWT institution comes from the database", async () => {
  const bcrypt = await import("bcryptjs");
  const { authOptions } = await import("@/auth");
  const hash = await bcrypt.hash(fixturePassword, 4);
  await prisma.user.update({ where: { id: studentId }, data: { password: hash } });
  const user = await prisma.user.findUniqueOrThrow({ where: { id: studentId } });
  const provider = authOptions.providers.find(p => p.id === "credentials") as import("next-auth/providers/credentials").CredentialsConfig;
  const authorize = provider.options?.authorize ?? provider.authorize;
  assert.ok(await authorize({ email: user.email.toUpperCase(), password: fixturePassword }, {}));
  assert.equal(await authorize({ email: user.email, password: "incorrect" }, {}), null);
  await prisma.institution.update({ where: { id: universityA }, data: { defaultDomain: testDomain("new-default", tag) } });
  assert.ok(await authorize({ email: user.email, password: fixturePassword }, {}));
  assert.equal(await authOptions.callbacks!.signIn!({ user: { email: user.email }, account: { provider: "google" }, profile: { email_verified: true } } as never), true);
  assert.equal(await authOptions.callbacks!.signIn!({ user: { email: user.email }, account: { provider: "google" }, profile: {} } as never), "/signup?error=google_unverified");
  const token = await authOptions.callbacks!.jwt!({ token: {}, user: { email: user.email }, account: null } as never);
  assert.equal(token.institutionId, universityA); assert.equal(token.role, "student");
  const session = await authOptions.callbacks!.session!({ session: { user: {} }, token } as never);
  assert.ok(session.user && "institutionId" in session.user);
  assert.equal(session.user.institutionId, universityA);
});
