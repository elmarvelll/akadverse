import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { encode } from "next-auth/jwt";
import type { Profile } from "next-auth";

type Role = "student" | "faculty" | "hod" | "dapu";
const googleProfile = (verified: boolean): Profile & { email_verified: boolean } => ({ email_verified: verified });
// The roles people sign up as. HOD and DAPU are given to a lecturer afterwards.
const roles: Role[] = ["student", "faculty"];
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
  pendingSignup: {
    deleteMany: async () => ({ count: 1 }), findUnique: async () => pending,
    update: async ({ data }: { data: object }) => Object.assign(pending, data), updateMany: async ({ data }: { data: object }) => { Object.assign(pending, data); return { count: 1 }; },
  },
} } });
mock.module("@/lib/database/elearning", { namedExports: { elearningDb: {
  studentProfile: { findUnique: async () => null },
} } });
// Who is on the university's lists; the lists themselves are tested in membership.db.test.ts.
const DEFAULT = "verified@university.example.test";
let listed = makeLists();
function makeLists() { return { student: new Set([`verified@${domains.student}`, DEFAULT]), faculty: new Set([`verified@${domains.faculty}`, DEFAULT]) }; }
const onList = (role: "student" | "faculty", email: string) => { if (!listed[role].has(email)) throw new Error("hasn't added you"); };
mock.module("@/services/auth/student-signup/student-on-list", { namedExports: {
  findStudentOnList: async (_school: object, email: string) => (onList("student", email), { id: "record-a", userId: null, firstName: "Google", lastName: "Identity", otherNames: null, matricNumber: null, regNumber: "R1", programme: "Physics", department: "Science", level: 100, admissionYear: 2026 }),
  hasStudentProfile: async () => false, freeStudentRecord: async () => {}, joinStudentRecord: async () => {},
  alreadyRegistered: () => new Error("already registered"),
} });
const lecturers: string[] = [];
mock.module("@/services/auth/staff-signup/lecturer-on-list", { namedExports: {
  findLecturerOnList: async (_school: object, email: string) => (onList("faculty", email), { id: "record-b", userId: null, firstName: "Google", lastName: "Identity", otherNames: null, staffId: "S1", department: "Science" }),
  freeStaffRecord: async () => {}, leaveStaffRecord: async () => {}, joinStaffRecord: async (_school: string, _record: string, userId: string) => { lecturers.push(userId); },
} });
mock.module("@/services/auth/signup-otp/issue-signup-otp", { namedExports: { issueSignupOtp: async (email: string, details: Record<string, unknown>) => {
  issueCount++; issued = { email, ...details }; pending = { id: "pending-a", ...issued };
  return { pendingId: "pending-a", email };
} } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async () => ({ pending, release: async () => ({ count: 1 }) }) } });
let createToken: typeof import("@/services/auth/google-signup/google-signup-token").createGoogleSignupToken;
let readToken: typeof import("@/services/auth/google-signup/google-signup-token").readGoogleSignupToken;
let startStaff: typeof import("@/services/auth/staff-signup/start-staff-signup").startStaffSignup;
let verifyStaff: typeof import("@/services/auth/staff-signup/verify-staff-signup").verifyStaffSignup;
let completeStaff: typeof import("@/services/auth/staff-signup/complete-staff-signup").completeStaffSignup;
let startStudent: typeof import("@/services/auth/student-signup/start-student-signup").startStudentSignup;
let context: typeof import("@/app/api/signup/google-context/route").GET;
let options: typeof import("@/auth").authOptions;
before(async () => {
  ({ createGoogleSignupToken: createToken, readGoogleSignupToken: readToken } = await import("@/services/auth/google-signup/google-signup-token"));
  ({ startStaffSignup: startStaff } = await import("@/services/auth/staff-signup/start-staff-signup"));
  ({ verifyStaffSignup: verifyStaff } = await import("@/services/auth/staff-signup/verify-staff-signup"));
  ({ completeStaffSignup: completeStaff } = await import("@/services/auth/staff-signup/complete-staff-signup"));
  ({ startStudentSignup: startStudent } = await import("@/services/auth/student-signup/start-student-signup"));
  ({ GET: context } = await import("@/app/api/signup/google-context/route"));
  ({ authOptions: options } = await import("@/auth"));
});
beforeEach(() => { users.clear(); members.clear(); institution = makeInstitution(); listed = makeLists(); issued = null; pending = {}; issueCount = 0; });
const identity = (role: Role) => ({ email: `verified@${domains[role]}`, firstName: "Google", lastName: "Identity" });
async function start(role: Role, googleToken: string) {
  if (role === "student") return startStudent({ institutionId: institution.id, googleToken });
  return startStaff({ institutionId: institution.id, googleToken, localPart: "attacker" });
}
for (const role of roles) it(`accepts a verified Google identity on the selected ${role} list`, async () => {
  const result = await start(role, await createToken(identity(role)));
  assert.equal(result.email, identity(role).email);
  assert.equal(issued!.authMethod, "google"); assert.equal(issued!.passwordHash, null);
  assert.equal(issued!.role, role); assert.equal(issued!.firstName, "Google"); assert.equal(issueCount, 1);
  assert.equal(users.size, 0, "Google identity alone must not create an account before OTP");
});
it("rejects someone who isn't on the selected role's list before issuing an OTP", async () => {
  for (const emailRole of roles) for (const selectedRole of roles) if (emailRole !== selectedRole) {
    await assert.rejects(start(selectedRole, await createToken(identity(emailRole))), /hasn't added you/);
  }
  assert.equal(issueCount, 0); assert.equal(users.size, 0);
});
it("refuses HOD and DAPU sign-ups, whatever the verified Google identity", async () => {
  const { registrationInstitution } = await import("@/services/institutions/access");
  for (const role of ["hod", "dapu"] as const) {
    await assert.rejects(registrationInstitution(institution.id, role), /Sign up as a student or a lecturer/);
    await assert.rejects(start("faculty", await createToken(identity(role))));
  }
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
it("validates shared Google context against current institution status and sign-up roles", async () => {
  const token = await createToken(identity("faculty"));
  const request = (role: string, id = institution.id) => new Request(`https://akadverse.test/api/signup/google-context?${new URLSearchParams({ token, role, institutionId: id })}`);
  const success = await context(request("faculty"));
  assert.equal(success.status, 200); assert.equal(success.headers.get("cache-control"), "no-store");
  assert.equal((await success.json()).email, identity("faculty").email);
  assert.equal((await context(request("student"))).status, 200, "whether they are on that list is checked when they continue");
  for (const role of ["hod", "dapu", "super_admin", "admin"]) assert.equal((await context(request(role))).status, 400);
  assert.equal((await context(request("faculty", "missing"))).status, 403);
  institution.isActive = false; assert.equal((await context(request("faculty"))).status, 403);
});
it("a domain change during sign-up doesn't stop someone on the list, but leaving the list does", async () => {
  await start("faculty", await createToken(identity("faculty")));
  institution.roleDomains = institution.roleDomains.map(item => item.role === "faculty" ? { ...item, customDomain: "changed.example.test" } : item);
  assert.equal((await start("faculty", await createToken(identity("faculty")))).email, identity("faculty").email);
  assert.equal((await verifyStaff("pending-a", "123456")).details.staffId, "S1");
  listed.faculty.clear();
  await assert.rejects(verifyStaff("pending-a", "123456"), /hasn't added you/); assert.equal(users.size, 0);
});
it("completes lecturer Google signup without a password, approved because they are on the staff list", async () => {
  await start("faculty", await createToken(identity("faculty")));
  const verified = await verifyStaff("pending-a", "123456");
  assert.equal(verified.needsPassword, false); assert.equal(users.size, 0, "no account before the details are confirmed");
  await assert.rejects(completeStaff({ pendingId: "pending-a", token: "guess" }), /expired/);
  const result = await completeStaff({ pendingId: "pending-a", token: verified.token });
  assert.deepEqual(lecturers, [result.userId]);
  const user = users.get(result.userId)!;
  assert.equal(user.email, identity("faculty").email); assert.equal(user.password, ""); assert.equal(user.role, "faculty");
  assert.equal(members.get(result.userId)!.requestedRole, "faculty"); assert.equal(members.get(result.userId)!.staffStatus, "APPROVED");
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
