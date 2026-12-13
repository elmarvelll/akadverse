import "../helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { registrationInstitution, requireAcademicMembership, saveVerifiedMembership } from "@/services/institutions/access";
import { LEGACY_WORKSPACE_KEY } from "@/services/institutions/policy";
import { startStaffSignup } from "@/services/auth/staff-signup/start-staff-signup";
import { verifyStaffSignup } from "@/services/auth/staff-signup/verify-staff-signup";
import { startStudentSignup } from "@/services/auth/student-signup/start-student-signup";
import { verifyStudentSignup } from "@/services/auth/student-signup/verify-student-signup";
import { getStudentSignupOptions } from "@/services/auth/student-signup/get-signup-options";
import { elearningDb } from "@/lib/db/elearning";

// Per-run synthetic password; never a service credential.
const fixturePassword = randomBytes(24).toString("base64url");
const tag = randomUUID().slice(0, 8);
let covenant: string, landmark: string, studentId: string;
const domain = `test-${tag}.edu.ng`;
const studentInput = (institutionId: string, localPart: string) => ({ institutionId, localPart, firstName: "Synthetic", lastName: "Student", password: fixturePassword, matricNumber: "", collegeId: "", departmentId: "", programmeId: "", level: 0 });
before(async () => {
  const first = await prisma.institution.create({ data: { name: `Covenant test ${tag}`, identityKey: `NG:covenant-${tag}`, slug: `covenant-${tag}`, country: "Nigeria", countryCode: "NG", defaultDomain: domain, discoveredDomains: [domain], isApproved: true, approvedAt: new Date() } });
  const second = await prisma.institution.create({ data: { name: `Landmark test ${tag}`, identityKey: `NG:landmark-${tag}`, slug: `landmark-${tag}`, country: "Nigeria", countryCode: "NG", defaultDomain: `landmark-${tag}.edu.ng`, discoveredDomains: [], isApproved: true } });
  covenant = first.id; landmark = second.id;
});
after(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });

it("stores two independent tenants and refuses direct academic access to both until isolation is certified", async () => {
  const user = await prisma.user.create({ data: { email: `existing-${tag}@${domain}`, firstName: "Test", lastName: "User", password: "preserved-hash", role: "student" } });
  studentId = user.id;
  await saveVerifiedMembership(user.id, covenant, "student");
  await saveVerifiedMembership(user.id, covenant, "student");
  assert.equal(await prisma.institutionMembership.count({ where: { userId: user.id } }), 1);
  await assert.rejects(saveVerifiedMembership(user.id, landmark, "student"));
  await assert.rejects(requireAcademicMembership(user.id, "student"));
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).password, "preserved-hash");
});
it("fresh guards revoke suspended tenants and changed roles even when a caller holds an old session", async () => {
  // Temporarily transfer the singleton key between synthetic fixtures only.
  const previousWorkspace = await prisma.institution.findUnique({ where: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
  if (previousWorkspace) await prisma.institution.update({ where: { id: previousWorkspace.id }, data: { legacyWorkspaceKey: null } });
  await prisma.institution.update({ where: { id: covenant }, data: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
  await requireAcademicMembership(studentId, "student");
  await prisma.institution.update({ where: { id: covenant }, data: { isActive: false } });
  await assert.rejects(requireAcademicMembership(studentId, "student"));
  await assert.rejects(registrationInstitution(covenant, "student"));
  await prisma.institution.update({ where: { id: covenant }, data: { isActive: true } });
  await prisma.user.update({ where: { id: studentId }, data: { role: "hod" } });
  await assert.rejects(requireAcademicMembership(studentId, "student"));
  await prisma.user.update({ where: { id: studentId }, data: { role: "student" } });
  await prisma.institution.update({ where: { id: covenant }, data: { legacyWorkspaceKey: null } });
  if (previousWorkspace) await prisma.institution.update({ where: { id: previousWorkspace.id }, data: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
});
it("uses database compound constraints for concurrent role-domain saves and per-role fallback", async () => {
  const writes = Array.from({ length: 5 }, () => prisma.institutionRoleDomain.upsert({ where: { institutionId_role: { institutionId: covenant, role: "student" } }, create: { institutionId: covenant, role: "student", customDomain: `student-${tag}.edu.ng` }, update: { customDomain: `student-${tag}.edu.ng` } }));
  await Promise.all(writes);
  assert.equal(await prisma.institutionRoleDomain.count({ where: { institutionId: covenant, role: "student" } }), 1);
  assert.equal((await registrationInstitution(covenant, "student")).domain, `student-${tag}.edu.ng`);
  assert.equal((await registrationInstitution(covenant, "faculty")).domain, domain);
  await prisma.institutionRoleDomain.deleteMany({ where: { institutionId: covenant, role: "student" } });
  assert.equal((await registrationInstitution(covenant, "student")).domain, domain);
});
it("requires OTP before new-tenant membership, rejects wrong codes and exposes no legacy academic options", async () => {
  let code = "";
  const input = studentInput(landmark, `new-${tag}`);
  const pending = await startStudentSignup(input, async (_email, otp) => { code = otp; });
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0);
  await assert.rejects(verifyStudentSignup(pending.pendingId, code === "000000" ? "111111" : "000000"));
  const result = await verifyStudentSignup(pending.pendingId, code);
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: result.userId } });
  assert.equal(member.institutionId, landmark); assert.ok(member.emailVerifiedAt);
  assert.equal(await elearningDb.studentProfile.count({ where: { userId: result.userId } }), 0);
  const options = await getStudentSignupOptions(landmark);
  assert.deepEqual(options.colleges, []);
  await assert.rejects(requireAcademicMembership(result.userId, "student"));
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
});
it("staff OTP records the requested role but never grants HOD or creates a privileged profile", async () => {
  let code = "";
  const pending = await startStaffSignup({ institutionId: landmark, localPart: `staff-${tag}`, accountType: "hod", firstName: "Synthetic", lastName: "Staff", password: fixturePassword }, async (_email, otp) => { code = otp; });
  const result = await verifyStaffSignup(pending.pendingId, code);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: result.userId } })).role, "student");
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: result.userId } });
  assert.equal(member.requestedRole, "hod"); assert.equal(member.institutionId, landmark);
  assert.equal(await elearningDb.hodProfile.count({ where: { userId: result.userId } }), 0);
  await assert.rejects(requireAcademicMembership(result.userId, "student"));
});
it("rejects missing, unapproved, suspended and tampered institution choices before emailing", async () => {
  let sent = 0;
  const send = async () => { sent++; };
  await assert.rejects(startStudentSignup(studentInput("missing", "fake"), send));
  await prisma.institution.update({ where: { id: landmark }, data: { isApproved: false } });
  await assert.rejects(startStudentSignup(studentInput(landmark, "fake"), send));
  await prisma.institution.update({ where: { id: landmark }, data: { isApproved: true, isActive: false } });
  await assert.rejects(startStudentSignup(studentInput(landmark, "fake"), send));
  await prisma.institution.update({ where: { id: landmark }, data: { isActive: true } });
  await assert.rejects(startStudentSignup(studentInput(landmark, "fake@evil.test"), send));
  assert.equal(sent, 0);
});
it("revalidates domain and institution status after OTP issuance", async () => {
  let code = "";
  const pending = await startStudentSignup(studentInput(landmark, `changed-${tag}`), async (_email, otp) => { code = otp; });
  await prisma.institutionRoleDomain.create({ data: { institutionId: landmark, role: "student", customDomain: `changed-${tag}.edu.ng` } });
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0);
});
it("concurrent duplicate approvals cannot bypass the stable identity constraint", async () => {
  const data = { name: `Concurrent ${tag}`, identityKey: `NG:concurrent-${tag}`, slug: `concurrent-${tag}`, country: "Nigeria", countryCode: "NG", defaultDomain: domain, discoveredDomains: [] };
  const results = await Promise.allSettled([prisma.institution.create({ data }), prisma.institution.create({ data })]);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
});
it("credentials and Google preserve existing verified identities across domain changes; JWT institution comes from the database", async () => {
  const bcrypt = await import("bcryptjs");
  const { authOptions } = await import("@/lib/auth");
  const hash = await bcrypt.hash(fixturePassword, 4);
  await prisma.user.update({ where: { id: studentId }, data: { password: hash } });
  const user = await prisma.user.findUniqueOrThrow({ where: { id: studentId } });
  const provider = authOptions.providers.find(p => p.id === "credentials") as import("next-auth/providers/credentials").CredentialsConfig;
  const authorize = provider.options?.authorize ?? provider.authorize;
  assert.ok(await authorize({ email: user.email.toUpperCase(), password: fixturePassword }, {}));
  assert.equal(await authorize({ email: user.email, password: "incorrect" }, {}), null);
  await prisma.institution.update({ where: { id: covenant }, data: { defaultDomain: `new-default-${tag}.edu.ng` } });
  assert.ok(await authorize({ email: user.email, password: fixturePassword }, {}));
  assert.equal(await authOptions.callbacks!.signIn!({ user: { email: user.email }, account: { provider: "google" }, profile: { email_verified: true } } as never), true);
  assert.equal(await authOptions.callbacks!.signIn!({ user: { email: user.email }, account: { provider: "google" }, profile: {} } as never), "/signup?error=google_unverified");
  const token = await authOptions.callbacks!.jwt!({ token: {}, user: { email: user.email }, account: null } as never);
  assert.equal(token.institutionId, covenant); assert.equal(token.role, "student");
  const session = await authOptions.callbacks!.session!({ session: { user: {} }, token } as never);
  assert.ok(session.user && "institutionId" in session.user);
  assert.equal(session.user.institutionId, covenant);
});
