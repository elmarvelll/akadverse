import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { encode } from "next-auth/jwt";
import type { Profile } from "next-auth";

type Role = "student" | "faculty" | "hod" | "dapu";
const googleProfile = (verified: boolean): Profile & { email_verified: boolean } => ({ email_verified: verified });
// The roles people sign up as. HOD is a responsibility DAPU gives a lecturer (roles plan, phase 5); see the HOD test below.
const roles: Role[] = ["student", "faculty", "dapu"];
const domains = { student: "students.example.test", faculty: "faculty.example.test", hod: "hod.example.test", dapu: "dapu.example.test" };
const users = new Map<string, Record<string, unknown>>();
const members = new Map<string, Record<string, unknown>>();
let institution = makeInstitution();
function makeInstitution() { return { id: "institution-a", isApproved: true, isActive: true, stage: "LIVE", elearningEnabled: false, defaultDomain: "university.example.test", roleDomains: roles.map(role => ({ role, customDomain: domains[role] })) }; }
let issued: Record<string, unknown> | null = null;
let pending: Record<string, unknown> = {};
let issueCount = 0;
mock.module("@/lib/database/prisma", { namedExports: { prisma: {
  institution: { findUnique: async ({ where }: { where: { id: string } }) => where.id === institution.id ? institution : null },
  user: {
    findUnique: async ({ where }: { where: { email?: string; id?: string } }) => where.id ? users.get(where.id) ?? null : [...users.values()].find(user => user.email === where.email) ?? null,
    create: async ({ data }: { data: Record<string, unknown> & { id: string } }) => { users.set(data.id, data); return data; },
    deleteMany: async ({ where }: { where: { id: string } }) => { users.delete(where.id); members.delete(where.id); return { count: 1 }; },
  },
  institutionMembership: {
    findUnique: async ({ where }: { where: { userId: string } }) => members.get(where.userId) ?? null,
    upsert: async ({ create }: { create: Record<string, unknown> & { userId: string } }) => { const row = { ...create, isActive: true }; members.set(create.userId, row); return row; },
  },
  pendingSignup: { deleteMany: async () => ({ count: 1 }) },
} } });
mock.module("@/lib/database/elearning", { namedExports: { elearningDb: {
  studentProfile: { findUnique: async () => null },
} } });
mock.module("@/services/auth/signup-otp/issue-signup-otp", { namedExports: { issueSignupOtp: async (email: string, details: Record<string, unknown>) => {
  issueCount++; issued = { email, ...details }; pending = { id: "pending-a", ...issued };
  return { pendingId: "pending-a", email };
} } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async () => ({ pending, release: async () => ({ count: 1 }) }) } });
let createToken: typeof import("@/services/auth/google-signup/google-signup-token").createGoogleSignupToken;
let readToken: typeof import("@/services/auth/google-signup/google-signup-token").readGoogleSignupToken;
let startStaff: typeof import("@/services/auth/staff-signup/start-staff-signup").startStaffSignup;
let verifyStaff: typeof import("@/services/auth/staff-signup/verify-staff-signup").verifyStaffSignup;
let startStudent: typeof import("@/services/auth/student-signup/start-student-signup").startStudentSignup;
let context: typeof import("@/app/api/signup/google-context/route").GET;
let options: typeof import("@/auth").authOptions;
before(async () => {
  ({ createGoogleSignupToken: createToken, readGoogleSignupToken: readToken } = await import("@/services/auth/google-signup/google-signup-token"));
  ({ startStaffSignup: startStaff } = await import("@/services/auth/staff-signup/start-staff-signup"));
  ({ verifyStaffSignup: verifyStaff } = await import("@/services/auth/staff-signup/verify-staff-signup"));
  ({ startStudentSignup: startStudent } = await import("@/services/auth/student-signup/start-student-signup"));
  ({ GET: context } = await import("@/app/api/signup/google-context/route"));
  ({ authOptions: options } = await import("@/auth"));
});
beforeEach(() => { users.clear(); members.clear(); institution = makeInstitution(); issued = null; pending = {}; issueCount = 0; });
const identity = (role: Role) => ({ email: `verified@${domains[role]}`, firstName: "Google", lastName: "Identity" });
async function start(role: Role, googleToken: string) {
  if (role === "student") return startStudent({ institutionId: institution.id, firstName: "", lastName: "", googleToken, matricNumber: "", collegeId: "", departmentId: "", programmeId: "", level: 0 });
  return startStaff({ institutionId: institution.id, accountType: role, firstName: "", lastName: "", googleToken, localPart: "attacker", password: "must-not-be-used" });
}
for (const role of roles) it(`accepts a verified Google identity matching the selected ${role} domain`, async () => {
  const result = await start(role, await createToken(identity(role)));
  assert.equal(result.email, identity(role).email);
  assert.equal(issued!.authMethod, "google"); assert.equal(issued!.passwordHash, null);
  assert.equal(issued!.role, role); assert.equal(issued!.firstName, "Google"); assert.equal(issueCount, 1);
  assert.equal(users.size, 0, "Google identity alone must not create an account before OTP");
});
it("rejects every incompatible email/role combination before issuing an OTP", async () => {
  for (const emailRole of roles) for (const selectedRole of roles) if (emailRole !== selectedRole) {
    await assert.rejects(start(selectedRole, await createToken(identity(emailRole))));
  }
  assert.equal(issueCount, 0); assert.equal(users.size, 0);
});
it("refuses a HOD sign-up even with a verified Google identity on the HOD domain", async () => {
  await assert.rejects(start("hod", await createToken(identity("hod"))), /Choose Lecturer or DAPU/);
  assert.equal(issueCount, 0); assert.equal(users.size, 0);
});
it("uses the current default domain when a role has no override", async () => {
  institution.roleDomains = [];
  const token = await createToken({ email: "verified@university.example.test", firstName: "Google", lastName: "Identity" });
  for (const role of roles) assert.equal((await start(role, token)).email, "verified@university.example.test");
});
it("rejects invalid, expired or unrelated-purpose Google tokens", async () => {
  const wrongPurpose = await encode({ secret: process.env.NEXTAUTH_SECRET!, token: { purpose: "not-signup", ...identity("faculty") } as never });
  const expired = await encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: -120, token: { purpose: "google-signup", ...identity("faculty") } as never });
  for (const token of ["invalid", wrongPurpose, expired]) await assert.rejects(start("faculty", token));
  assert.equal(issueCount, 0);
});
it("validates shared Google context against current institution status and role domains", async () => {
  const token = await createToken(identity("faculty"));
  const request = (role: string, id = institution.id) => new Request(`https://akadverse.test/api/signup/google-context?${new URLSearchParams({ token, role, institutionId: id })}`);
  const success = await context(request("faculty"));
  assert.equal(success.status, 200); assert.equal(success.headers.get("cache-control"), "no-store");
  assert.equal((await success.json()).email, identity("faculty").email);
  for (const role of ["student", "hod", "dapu", "super_admin", "admin"]) assert.equal((await context(request(role))).status, 400);
  assert.equal((await context(request("faculty", "missing"))).status, 403);
  institution.isActive = false; assert.equal((await context(request("faculty"))).status, 403);
});
it("rechecks domain changes during OTP verification", async () => {
  await start("faculty", await createToken(identity("faculty")));
  institution.roleDomains = institution.roleDomains.map(item => item.role === "faculty" ? { ...item, customDomain: "changed.example.test" } : item);
  await assert.rejects(verifyStaff("pending-a", "123456")); assert.equal(users.size, 0);
});
for (const role of ["faculty", "dapu"] as const) it(`completes ${role} Google OTP signup without a password or automatic staff approval`, async () => {
  await start(role, await createToken(identity(role)));
  const result = await verifyStaff("pending-a", "123456");
  const user = users.get(result.userId)!;
  assert.equal(user.email, identity(role).email); assert.equal(user.password, "");
  // The staff role they asked for, waiting for approval: never student access (roles plan, phase 5).
  assert.equal(user.role, role); assert.equal(user.isAdmin ?? false, false);
  assert.equal(members.get(result.userId)!.requestedRole, role);
  assert.equal(members.get(result.userId)!.staffStatus, "PENDING");
});
it("refuses a HOD sign-up: HODs are lecturers appointed by DAPU", async () => {
  await assert.rejects(start("hod", await createToken(identity("hod"))), /Choose Lecturer or DAPU/);
  assert.equal(users.size, 0);
});
it("allows existing users of all roles to sign in with verified Google email", async () => {
  for (const role of roles) {
    const email = identity(role).email;
    users.set(role, { id: role, email, role, isAdmin: false });
    assert.equal(await options.callbacks!.signIn!({ user: { id: role, email }, account: { provider: "google", providerAccountId: role, type: "oauth" }, profile: googleProfile(true) }), true);
  }
  assert.equal(await options.callbacks!.signIn!({ user: { id: "faculty", email: identity("faculty").email }, account: { provider: "google", providerAccountId: "faculty", type: "oauth" }, profile: googleProfile(false) }), "/signup?error=google_unverified");
});
it("redirects a new verified staff Google identity to role selection instead of creating it", async () => {
  const result = await options.callbacks!.signIn!({ user: { id: "new-google", email: identity("hod").email, name: "Google Identity" }, account: { provider: "google", providerAccountId: "new-google", type: "oauth" }, profile: googleProfile(true) });
  assert.equal(typeof result, "string");
  const token = new URL(String(result), "https://akadverse.test").searchParams.get("google")!;
  assert.equal((await readToken(token)).email, identity("hod").email); assert.equal(users.size, 0);
});
