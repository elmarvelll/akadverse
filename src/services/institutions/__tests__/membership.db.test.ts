import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { registrationInstitution, requireAcademicMembership, saveVerifiedMembership } from "@/services/institutions/access";
import { startStaffSignup } from "@/services/auth/staff-signup/start-staff-signup";
import { verifyStaffSignup } from "@/services/auth/staff-signup/verify-staff-signup";
import { completeStaffSignup } from "@/services/auth/staff-signup/complete-staff-signup";
import { startStudentSignup } from "@/services/auth/student-signup/start-student-signup";
import { verifyStudentSignup } from "@/services/auth/student-signup/verify-student-signup";
import { completeStudentSignup } from "@/services/auth/student-signup/complete-student-signup";
import { getStudentSignupOptions } from "@/services/auth/student-signup/get-signup-options";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { ensureStudentProfile } from "@/services/e-learning/student-management/student-records";
import { createTestInstitution, removeTestData, testDomain, testInstitutionData, testTag } from "@tests/helpers/institution-fixtures";

// Per-run synthetic password; never a service credential.
const fixturePassword = randomBytes(24).toString("base64url");
const tag = testTag();
// Two fake tenants: A (has a discovered domain) and B.
let universityA: string, universityB: string, studentId: string;
const domain = testDomain("university-a", tag);
const studentInput = (institutionId: string, localPart: string) => ({ institutionId, localPart });
/** The code, then the details, then the password. */
async function finishStudent(pendingId: string, code: string, password: string | undefined = fixturePassword) {
  const { token } = await verifyStudentSignup(pendingId, code);
  return completeStudentSignup({ pendingId, token, password });
}
let listB: ReturnType<typeof scopeAcademicDatabase>;
before(async () => {
  universityA = (await createTestInstitution(tag, "A", { defaultDomain: domain, discoveredDomains: [domain], approvedAt: new Date() })).id;
  universityB = (await createTestInstitution(tag, "B")).id;
  // B has E-Learning off, and a student list all the same.
  await elearningDb.academicWorkspace.create({ data: { institutionId: universityB } });
  listB = scopeAcademicDatabase(universityB);
  const college = await listB.college.create({ data: { code: "SCB", name: `Science B ${tag}` } });
  const department = await listB.department.create({ data: { code: "PHB", name: `Physics B ${tag}`, collegeId: college.id } });
  const programme = await listB.programme.create({ data: { code: "PHY", name: `Physics ${tag}`, departmentId: department.id } });
  await listB.staffRecord.create({ data: { firstName: "Synthetic", lastName: "Staff", email: `staff-${tag}@${testDomain("university-B", tag)}`, staffId: "STB", departmentId: department.id } });
  await listB.studentRecord.createMany({ data: ["new", "changed"].map((name) => ({ firstName: "Synthetic", lastName: "Student", email: `${name}-${tag}@${testDomain("university-B", tag)}`, admissionYear: 2026, programmeId: programme.id, regNumber: name.toUpperCase() })) });
});
after(async () => {
  await listB.facultyProfile.deleteMany({}); await listB.staffRecord.deleteMany({}); await listB.studentRecord.deleteMany({}); await listB.programme.deleteMany({}); await listB.department.deleteMany({}); await listB.college.deleteMany({});
  await elearningDb.academicWorkspace.deleteMany({ where: { institutionId: universityB } });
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
  const verified = await verifyStudentSignup(pending.pendingId, code);
  assert.deepEqual([verified.details.name, verified.details.regNumber, verified.details.programme, verified.needsPassword], ["Synthetic Student", "NEW", `Physics ${tag}`, true]);
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0, "seeing the details creates nothing");
  // The code works once, and only the token it gave goes further.
  const finish = (token: string, password?: string) => completeStudentSignup({ pendingId: pending.pendingId, token, password });
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
  await assert.rejects(finish(code, fixturePassword), /expired/);
  await assert.rejects(finish(verified.token), /at least 8 characters/);
  await prisma.pendingSignup.update({ where: { id: pending.pendingId }, data: { otpExpiresAt: new Date(Date.now() - 1000) } });
  await assert.rejects(finish(verified.token, fixturePassword), /expired/);
  await prisma.pendingSignup.update({ where: { id: pending.pendingId }, data: { otpExpiresAt: new Date(Date.now() + 60_000) } });
  const attempts = await Promise.allSettled([finish(verified.token, fixturePassword), finish(verified.token, fixturePassword)]);
  const done = attempts.filter((attempt) => attempt.status === "fulfilled");
  assert.equal(done.length, 1, "two submits make one account");
  const result = done[0].value;
  assert.equal((await listB.studentRecord.findFirstOrThrow({ where: { regNumber: "NEW" } })).userId, result.userId);
  await assert.rejects(startStudentSignup(input, async () => {}), /already registered/);
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: result.userId } });
  assert.equal(member.institutionId, universityB); assert.ok(member.emailVerifiedAt);
  assert.equal(await elearningDb.studentProfile.count({ where: { userId: result.userId } }), 0);
  const options = await getStudentSignupOptions(universityB);
  assert.deepEqual(options.colleges, []);
  await assert.rejects(requireAcademicMembership(result.userId, "student"));
  await assert.rejects(verifyStudentSignup(pending.pendingId, code));
});
it("a lecturer on the staff list signs up like a student, approved, with no student access or responsibility", async () => {
  let code = "";
  const send = async (_email: string, otp: string) => { code = otp; };
  await assert.rejects(startStaffSignup({ institutionId: universityB, localPart: `stranger-${tag}` }, send), /hasn't added/);
  assert.equal(code, "", "nobody off the list gets a code");
  const pending = await startStaffSignup({ institutionId: universityB, localPart: `staff-${tag}` }, send);
  const { token, details, needsPassword } = await verifyStaffSignup(pending.pendingId, code);
  assert.deepEqual([details.name, details.staffId, details.department, needsPassword], ["Synthetic Staff", "STB", `Physics B ${tag}`, true]);
  assert.equal(await prisma.user.count({ where: { email: pending.email } }), 0, "seeing the details creates nothing");
  const attempts = await Promise.allSettled([1, 2].map(() => completeStaffSignup({ pendingId: pending.pendingId, token, password: fixturePassword })));
  const [done, ...more] = attempts.filter((attempt) => attempt.status === "fulfilled");
  assert.equal(more.length, 0, "two submits make one account");
  const { userId } = done.value;
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).role, "faculty");
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId } });
  assert.deepEqual([member.requestedRole, member.institutionId, member.staffStatus], ["faculty", universityB, "APPROVED"]);
  assert.equal(await elearningDb.hodProfile.count({ where: { userId } }) + await elearningDb.dapuProfile.count({ where: { userId } }), 0);
  await assert.rejects(requireAcademicMembership(userId, "student"));
  // B has E-Learning off.
  await assert.rejects(requireAcademicMembership(userId, "faculty"));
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
  await assert.rejects(startStudentSignup(studentInput(universityB, "not-listed"), send), (error: { status?: number; message: string }) => error.status === 404 && /hasn't added not-listed@/.test(error.message));
  assert.equal(sent, 0);
});
it("a domain change after OTP issuance changes nothing for someone on the list, but a suspended institution does", async () => {
  let code = "";
  const pending = await startStudentSignup(studentInput(universityB, `changed-${tag}`), async (_email, otp) => { code = otp; });
  await prisma.institutionRoleDomain.create({ data: { institutionId: universityB, role: "student", customDomain: testDomain("changed", tag) } });
  await prisma.institution.update({ where: { id: universityB }, data: { isActive: false } });
  await assert.rejects(verifyStudentSignup(pending.pendingId, code), /not accepting registrations/);
  await prisma.institution.update({ where: { id: universityB }, data: { isActive: true } });
  assert.equal((await verifyStudentSignup(pending.pendingId, code)).details.email, pending.email);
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
it("an old account with no profile signs up again with the same email and gets one", async () => {
  const root = testDomain("university-c", tag);
  const { id: institutionId } = await createTestInstitution(tag, "C", { defaultDomain: root, discoveredDomains: [root], approvedAt: new Date(), elearningEnabled: true });
  const db = scopeAcademicDatabase(institutionId);
  try {
    await elearningDb.academicWorkspace.create({ data: { institutionId, isReady: true } });
    const college = await db.college.create({ data: { institutionId, code: "CST", name: `Science ${tag}` } });
    const department = await db.department.create({ data: { institutionId, code: "CIS", name: `Computing ${tag}`, collegeId: college.id } });
    const programme = await db.programme.create({ data: { institutionId, code: "CSC", name: `Computer Science ${tag}`, departmentId: department.id, durationYears: 4 } });
    const old = await prisma.user.create({ data: { email: `old-${tag}@${root}`, firstName: "Old", lastName: "Account", password: "preserved-hash", role: "student" } });
    await saveVerifiedMembership(old.id, institutionId, "student");
    const input = studentInput(institutionId, `old-${tag}`);
    const record = { firstName: "Synthetic", lastName: "Student", email: old.email, admissionYear: 2025, programmeId: programme.id, matricNumber: "OLD/001" };

    let code = "";
    const send = async (_email: string, otp: string) => { code = otp; };
    // Nobody gets in without being on the university's list.
    await assert.rejects(startStudentSignup(input, send), /hasn't added/);
    const { id: recordId } = await db.studentRecord.create({ data: record });
    assert.equal(code, "");

    // Before the school has an academic session, a student still gets an account (Productivity, Marketplace), without an
    // academic profile. E-Learning makes the profile once there is a session.
    const early = await db.studentRecord.create({ data: { ...record, email: `early-${tag}@${root}`, matricNumber: "EARLY/001" } });
    const first = await startStudentSignup(studentInput(institutionId, `early-${tag}`), send);
    const { userId: earlyId } = await finishStudent(first.pendingId, code);
    assert.equal((await db.studentRecord.findUniqueOrThrow({ where: { id: early.id } })).userId, earlyId);
    assert.equal(await ensureStudentProfile(db, earlyId), null);
    await assert.rejects(startStudentSignup(studentInput(institutionId, `early-${tag}`), send), /already registered/);

    await db.academicSession.create({ data: { institutionId, name: "2026/2027", isCurrent: true } });
    // Two requests at once make one profile.
    const made = await Promise.all([ensureStudentProfile(db, earlyId), ensureStudentProfile(db, earlyId)]);
    assert.deepEqual(made.map((profile) => [profile?.level, profile?.matricNumber]), [[200, "EARLY/001"], [200, "EARLY/001"]]);
    assert.equal(await db.studentProfile.count({ where: { userId: earlyId } }), 1);
    assert.equal(await ensureStudentProfile(db, old.id), null); // not on the list as signed up
    await db.studentProfile.deleteMany({ where: { userId: earlyId } });
    await db.studentRecord.delete({ where: { id: early.id } });
    await prisma.user.delete({ where: { id: earlyId } });
    const pending = await startStudentSignup(input, send);
    assert.equal(pending.mode, "link");
    assert.deepEqual(await finishStudent(pending.pendingId, code, undefined), { email: old.email, userId: old.id, created: false });
    assert.equal((await db.studentProfile.findUniqueOrThrow({ where: { userId: old.id } })).level, 200);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: old.id } })).password, "preserved-hash");

    // The same person can't be registered twice, even with a corrected email; once that account is deleted, they can sign up again.
    await assert.rejects(startStudentSignup(input, send), /already registered/);
    await db.studentRecord.update({ where: { id: recordId }, data: { email: `again-${tag}@${root}` } });
    const again = studentInput(institutionId, `again-${tag}`);
    await assert.rejects(startStudentSignup(again, send), /already signed up with these details/);
    await db.studentProfile.deleteMany({ where: { userId: old.id } });
    await prisma.user.delete({ where: { id: old.id } });
    const retry = await startStudentSignup(again, send);
    // Taken off the list after the code: refused, with nothing left behind, and it works once they're back.
    const { token } = await verifyStudentSignup(retry.pendingId, code);
    const finish = () => completeStudentSignup({ pendingId: retry.pendingId, token, password: fixturePassword });
    await db.studentRecord.update({ where: { id: recordId }, data: { email: null } });
    await assert.rejects(finish(), /hasn't added/);
    assert.equal(await prisma.user.count({ where: { email: retry.email } }), 0);
    await db.studentRecord.update({ where: { id: recordId }, data: { email: retry.email } });
    const created = await finish();
    assert.equal((await db.studentRecord.findFirstOrThrow({})).userId, created.userId);
    const profile = await db.studentProfile.findUniqueOrThrow({ where: { userId: created.userId } });
    assert.deepEqual([profile.level, profile.matricNumber, profile.programmeId], [200, "OLD/001", programme.id]);

    // A lecturer: the same, with names, staff ID and department from the staff list.
    const staff = { institutionId, localPart: `lec-${tag}` };
    await assert.rejects(startStaffSignup(staff, send), /hasn't added/);
    const row = await db.staffRecord.create({ data: { firstName: "Synthetic", lastName: "Staff", email: `lec-${tag}@${root}`, staffId: "STF1", departmentId: department.id } });
    const started = await startStaffSignup(staff, send);
    const checked = await verifyStaffSignup(started.pendingId, code);
    const finishStaff = () => completeStaffSignup({ pendingId: started.pendingId, token: checked.token, password: fixturePassword });
    await db.staffRecord.update({ where: { id: row.id }, data: { email: null } });
    await assert.rejects(finishStaff(), /hasn't added/);
    assert.equal(await prisma.user.count({ where: { email: started.email } }), 0);
    await db.staffRecord.update({ where: { id: row.id }, data: { email: started.email } });
    const { userId } = await finishStaff();
    const lecturer = await db.facultyProfile.findUniqueOrThrow({ where: { userId } });
    assert.deepEqual([lecturer.staffId, lecturer.departmentId], ["STF1", department.id]);
    assert.equal((await db.staffRecord.findUniqueOrThrow({ where: { id: row.id } })).userId, userId);
    assert.equal((await prisma.institutionMembership.findUniqueOrThrow({ where: { userId } })).staffStatus, "APPROVED");
    await assert.rejects(startStaffSignup(staff, send), /already registered/);
    await db.staffRecord.update({ where: { id: row.id }, data: { email: `lec2-${tag}@${root}` } });
    await assert.rejects(startStaffSignup({ institutionId, localPart: `lec2-${tag}` }, send), /already signed up with these details/);
  } finally {
    await db.facultyProfile.deleteMany({}); await db.studentRecord.deleteMany({}); await db.staffRecord.deleteMany({}); await db.studentProfile.deleteMany({}); await db.academicSession.deleteMany({}); await db.programme.deleteMany({}); await db.department.deleteMany({}); await db.college.deleteMany({});
    await elearningDb.academicWorkspace.deleteMany({ where: { institutionId } });
  }
});
