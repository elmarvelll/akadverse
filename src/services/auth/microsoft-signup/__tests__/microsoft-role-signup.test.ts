import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { encode } from "next-auth/jwt";
import type { Profile } from "next-auth";

type Role = "student" | "faculty" | "hod" | "dapu";
const tenantId = "11111111-2222-3333-4444-555555555555";
process.env.AZURE_AD_TENANT_ID = tenantId;
process.env.AZURE_AD_CLIENT_ID = "test-microsoft-client";
process.env.AZURE_AD_CLIENT_SECRET = "test-microsoft-secret";
const microsoftProfile = (verified: boolean, email = "verified@faculty.example.test"): Profile => ({ sub: "subject-a", oid: "object-a", tid: tenantId, email, name: "Microsoft Identity", xms_edov: verified } as Profile);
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
const joined: string[] = [];
mock.module("@/services/auth/student-signup/student-on-list", { namedExports: {
  findStudentOnList: async (_school: object, email: string) => (onList("student", email), { id: "record-a", userId: null, firstName: "Microsoft", lastName: "Identity", otherNames: null, matricNumber: null, regNumber: "R1", programme: "Physics", department: "Science", level: 100, admissionYear: 2026 }),
  hasStudentProfile: async () => false, freeStudentRecord: async () => {}, joinStudentRecord: async (_school: string, _record: string, userId: string) => { joined.push(userId); },
  alreadyRegistered: () => new Error("already registered"),
} });
const lecturers: string[] = [];
mock.module("@/services/auth/staff-signup/lecturer-on-list", { namedExports: {
  findLecturerOnList: async (_school: object, email: string) => (onList("faculty", email), { id: "record-b", userId: null, firstName: "Microsoft", lastName: "Identity", otherNames: null, staffId: "S1", department: "Science" }),
  freeStaffRecord: async () => {}, leaveStaffRecord: async () => {}, joinStaffRecord: async (_school: string, _record: string, userId: string) => { lecturers.push(userId); },
} });
mock.module("@/services/auth/signup-otp/issue-signup-otp", { namedExports: { issueSignupOtp: async (email: string, details: Record<string, unknown>) => {
  issueCount++; issued = { email, ...details }; pending = { id: "pending-a", ...issued };
  return { pendingId: "pending-a", email };
} } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async () => ({ pending, release: async () => ({ count: 1 }) }) } });
let createToken: typeof import("@/services/auth/microsoft-signup/microsoft-signup-token").createMicrosoftSignupToken;
let readToken: typeof import("@/services/auth/microsoft-signup/microsoft-signup-token").readMicrosoftSignupToken;
let startStaff: typeof import("@/services/auth/staff-signup/start-staff-signup").startStaffSignup;
let verifyStaff: typeof import("@/services/auth/staff-signup/verify-staff-signup").verifyStaffSignup;
let completeStaff: typeof import("@/services/auth/staff-signup/complete-staff-signup").completeStaffSignup;
let startStudent: typeof import("@/services/auth/student-signup/start-student-signup").startStudentSignup;
let verifyStudent: typeof import("@/services/auth/student-signup/verify-student-signup").verifyStudentSignup;
let completeStudent: typeof import("@/services/auth/student-signup/complete-student-signup").completeStudentSignup;
let context: typeof import("@/app/api/signup/microsoft-context/route").GET;
let options: typeof import("@/auth").authOptions;
before(async () => {
  ({ createMicrosoftSignupToken: createToken, readMicrosoftSignupToken: readToken } = await import("@/services/auth/microsoft-signup/microsoft-signup-token"));
  ({ startStaffSignup: startStaff } = await import("@/services/auth/staff-signup/start-staff-signup"));
  ({ verifyStaffSignup: verifyStaff } = await import("@/services/auth/staff-signup/verify-staff-signup"));
  ({ completeStaffSignup: completeStaff } = await import("@/services/auth/staff-signup/complete-staff-signup"));
  ({ startStudentSignup: startStudent } = await import("@/services/auth/student-signup/start-student-signup"));
  ({ verifyStudentSignup: verifyStudent } = await import("@/services/auth/student-signup/verify-student-signup"));
  ({ completeStudentSignup: completeStudent } = await import("@/services/auth/student-signup/complete-student-signup"));
  ({ GET: context } = await import("@/app/api/signup/microsoft-context/route"));
  ({ authOptions: options } = await import("@/auth"));
});
beforeEach(() => { users.clear(); members.clear(); institution = makeInstitution(); listed = makeLists(); issued = null; pending = {}; issueCount = 0; });
const identity = (role: Role) => ({ tenantId, objectId: "object-a", email: `verified@${domains[role]}`, firstName: "Microsoft", lastName: "Identity" });
async function start(role: Role, microsoftToken: string) {
  if (role === "student") return startStudent({ institutionId: institution.id, microsoftToken });
  return startStaff({ institutionId: institution.id, microsoftToken, localPart: "attacker" });
}
for (const role of roles) it(`accepts a verified Microsoft identity on the selected ${role} list`, async () => {
  const result = await start(role, await createToken(identity(role)));
  assert.equal(result.email, identity(role).email);
  assert.equal(issued!.authMethod, "microsoft"); assert.equal(issued!.passwordHash, null);
  assert.equal(issued!.role, role); assert.equal(issued!.firstName, "Microsoft"); assert.equal(issueCount, 1);
  assert.equal(users.size, 0, "Microsoft identity alone must not create an account before OTP");
});
it("rejects someone who isn't on the selected role's list before issuing an OTP", async () => {
  for (const emailRole of roles) for (const selectedRole of roles) if (emailRole !== selectedRole) {
    await assert.rejects(start(selectedRole, await createToken(identity(emailRole))), /hasn't added you/);
  }
  assert.equal(issueCount, 0); assert.equal(users.size, 0);
});
it("refuses HOD and DAPU sign-ups, whatever the verified Microsoft identity", async () => {
  const { registrationInstitution } = await import("@/services/institutions/access");
  for (const role of ["hod", "dapu"] as const) {
    await assert.rejects(registrationInstitution(institution.id, role), /Sign up as a student or a lecturer/);
    await assert.rejects(start("faculty", await createToken(identity(role))));
  }
  assert.equal(issueCount, 0); assert.equal(users.size, 0);
});
it("uses the current default domain when a role has no override", async () => {
  institution.roleDomains = [];
  const token = await createToken({ tenantId, objectId: "object-a", email: "verified@university.example.test", firstName: "Microsoft", lastName: "Identity" });
  for (const role of roles) assert.equal((await start(role, token)).email, "verified@university.example.test");
});
it("rejects invalid, expired or unrelated-purpose Microsoft tokens", async () => {
  const wrongPurpose = await encode({ secret: process.env.NEXTAUTH_SECRET!, token: { purpose: "not-signup", ...identity("faculty") } as never });
  const expired = await encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: -120, token: { purpose: "microsoft-signup", ...identity("faculty") } as never });
  for (const token of ["invalid", wrongPurpose, expired]) await assert.rejects(start("faculty", token));
  assert.equal(issueCount, 0);
});
it("validates shared Microsoft context against current institution status and sign-up roles", async () => {
  const token = await createToken(identity("faculty"));
  const request = (role: string, id = institution.id) => new Request(`https://akadverse.test/api/signup/microsoft-context?${new URLSearchParams({ token, role, institutionId: id })}`);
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
it("completes lecturer Microsoft signup without a password, approved because they are on the staff list", async () => {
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
it("allows existing users of all roles to sign in with verified Microsoft email", async () => {
  for (const role of roles) {
    const email = identity(role).email;
    users.set(role, { id: role, email, role, isAdmin: false });
    assert.equal(await options.callbacks!.signIn!({ user: { id: role, email }, account: { provider: "azure-ad", providerAccountId: role, type: "oauth" }, profile: microsoftProfile(true, email) }), true);
  }
  assert.equal(await options.callbacks!.signIn!({ user: { id: "faculty", email: identity("faculty").email }, account: { provider: "azure-ad", providerAccountId: "faculty", type: "oauth" }, profile: microsoftProfile(false, identity("faculty").email) }), "/signup?error=microsoft_unverified");
});
it("redirects a new verified staff Microsoft identity to role selection instead of creating it", async () => {
  const result = await options.callbacks!.signIn!({ user: { id: "new-microsoft", email: identity("hod").email, name: "Microsoft Identity" }, account: { provider: "azure-ad", providerAccountId: "new-microsoft", type: "oauth" }, profile: microsoftProfile(true, identity("hod").email) });
  assert.equal(typeof result, "string");
  const token = new URL(String(result), "https://akadverse.test").searchParams.get("microsoft")!;
  assert.equal((await readToken(token)).email, identity("hod").email); assert.equal(users.size, 0);
});

it("uses only verified ID-token claims for existing Microsoft account matching", async () => {
  const email = identity("faculty").email;
  users.set("faculty", { id: "faculty", email, role: "faculty" });
  const user = { id: "callback", email: "attacker@other.example.test" };
  assert.equal(await options.callbacks!.signIn!({ user, account: { provider: "azure-ad", providerAccountId: "object-a", type: "oauth" }, profile: microsoftProfile(true, email) }), true);
  assert.equal(user.email, email);
});
it("rejects missing verification, username-only, wrong-tenant and malformed Microsoft claims", async () => {
  const { verifiedMicrosoftIdentity } = await import("@/services/auth/microsoft-signup/microsoft-identity");
  const valid = microsoftProfile(true, identity("student").email) as Record<string, unknown>;
  assert.equal(verifiedMicrosoftIdentity(valid)?.email, identity("student").email);
  for (const altered of [
    { xms_edov: false }, { xms_edov: undefined, email_verified: true }, { xms_edov: "true" },
    { email: undefined, preferred_username: identity("student").email }, { email: "not-an-email" },
    { tid: "another-tenant" }, { tid: undefined }, { oid: "" }, { sub: "" },
  ]) {
    const profile = { ...valid, ...altered };
    assert.equal(verifiedMicrosoftIdentity(profile), null);
    assert.equal(await options.callbacks!.signIn!({ user: { id: "callback", email: identity("student").email }, account: { provider: "azure-ad", providerAccountId: "object-a", type: "oauth" }, profile }), "/signup?error=microsoft_unverified");
  }
  assert.equal(verifiedMicrosoftIdentity(valid, "common"), null);
  assert.equal(users.size, 0);
});
it("separates Google and Microsoft signup tokens and rejects mixed provider inputs", async () => {
  const { createGoogleSignupToken, readGoogleSignupToken } = await import("@/services/auth/google-signup/google-signup-token");
  const microsoftToken = await createToken(identity("student"));
  const googleToken = await createGoogleSignupToken(identity("student"));
  await assert.rejects(readToken(googleToken));
  await assert.rejects(readGoogleSignupToken(microsoftToken));
  await assert.rejects(startStaff({ institutionId: institution.id, googleToken, microsoftToken }));
  await assert.rejects(startStaff({ institutionId: institution.id, microsoftToken: "" }));
  assert.equal(issueCount, 0);
});
it("invalidates Microsoft signup context when the configured tenant changes", async () => {
  const token = await createToken(identity("student"));
  process.env.AZURE_AD_TENANT_ID = "other-tenant";
  try { await assert.rejects(readToken(token)); } finally { process.env.AZURE_AD_TENANT_ID = tenantId; }
});
it("completes Microsoft student OTP signup without a password or admin grant", async () => {
  await start("student", await createToken(identity("student")));
  const verified = await verifyStudent("pending-a", "123456");
  assert.equal(verified.needsPassword, false); assert.equal(users.size, 0, "no account before the details are confirmed");
  const result = await completeStudent({ pendingId: "pending-a", token: verified.token });
  assert.deepEqual(joined, [result.userId]);
  const user = users.get(result.userId)!;
  assert.equal(user.email, identity("student").email); assert.equal(user.password, "");
  assert.equal(user.role, "student"); assert.equal(user.isAdmin ?? false, false);
});
it("configures validated ID-token claims and standard OIDC callback checks", () => {
  const provider = options.providers.find(item => typeof item !== "function" && item.id === "azure-ad") as { options?: { idToken?: boolean; checks?: string[]; tenantId?: string; authorization?: { params?: { scope?: string } } } };
  assert.ok(provider); assert.equal(provider.options?.idToken, true);
  assert.deepEqual(provider.options?.checks, ["pkce", "state", "nonce"]);
  assert.equal(provider.options?.tenantId, tenantId);
  assert.equal(provider.options?.authorization?.params?.scope, "openid profile email");
});
