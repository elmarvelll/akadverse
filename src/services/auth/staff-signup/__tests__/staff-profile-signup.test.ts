import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";

type Role = "faculty" | "hod" | "dapu";
type Row = { id: string; userId: string; institutionId: string; departmentId?: string };
const users = new Map<string, Record<string, unknown>>();
const memberships = new Map<string, string>();
const statuses = new Map<string, string>();
const profiles: Record<Role, Map<string, Row>> = { faculty: new Map(), hod: new Map(), dapu: new Map() };
const events: string[] = [];
let enabled = true, wrongOtp = false, failMembership = false, failPendingDelete = false;
let failProfile = false, persistBeforeProfileError = false, failProfileCleanup = false;
let releaseCalls = 0, issueCalls = 0;
let departmentOwner: string | null = "institution-a", collegeOwner: string | null = "institution-a";
let departmentExists = true, departmentCode = "EIENG";
const college = () => ({ id: "college-a", institutionId: collegeOwner, code: "CoE" });
const department = () => ({ id: "department-a", institutionId: departmentOwner, collegeId: "college-a", code: departmentCode, college: college() });
let pending = makePending("faculty");
function makePending(role: Role) {
  return { id: "pending-a", email: `${role}@staff.example.test`, role, passwordHash: "stored-password-hash" as string | null, authMethod: "credentials" as "credentials" | "google" | "microsoft", firstName: "Staff", lastName: "Applicant",
    payload: { institutionId: "institution-a", accountType: role, departmentId: role === "dapu" ? null : "department-a", location: "Lagos" } };
}
// Sign-up reads and writes through the school's own client (phase 2 step 8), which adds the school to
// every query and write. The mock does the same, and like the database it never finds a department or
// college of another school.
function profileDelegate(role: Role, institutionId: string) {
  return {
    findUnique: async ({ where }: { where: { departmentId?: string } }) => [...profiles[role].values()].find(row => row.departmentId === where.departmentId) ?? null,
    create: async ({ data }: { data: Omit<Row, "id" | "institutionId"> }) => {
      events.push(`profile-create:${role}`);
      const row = { ...data, institutionId, id: `profile-${data.userId}` };
      if (failProfile && !persistBeforeProfileError) throw { code: "P2002" };
      profiles[role].set(data.userId, row);
      if (failProfile) throw Error("Simulated lost profile-write response");
      return row;
    },
    deleteMany: async ({ where }: { where: { userId: string } }) => {
      events.push(`profile-delete:${role}`);
      if (failProfileCleanup) throw Error("Simulated cleanup failure");
      const row = profiles[role].get(where.userId);
      const count = row?.institutionId === institutionId ? 1 : 0;
      if (count) profiles[role].delete(where.userId);
      return { count };
    },
  };
}
mock.module("@/lib/database/prisma", { namedExports: { prisma: {
  user: {
    findUnique: async ({ where }: { where: { email: string } }) => [...users.values()].find(user => user.email === where.email) ?? null,
    create: async ({ data }: { data: Record<string, unknown> & { id: string } }) => { events.push("core-create"); users.set(data.id, data); return data; },
    deleteMany: async ({ where }: { where: { id: string } }) => { events.push("core-delete"); users.delete(where.id); memberships.delete(where.id); return { count: 1 }; },
  },
  pendingSignup: { deleteMany: async () => { events.push("pending-delete"); if (failPendingDelete) throw Error("Simulated completion failure"); return { count: 1 }; } },
} } });
mock.module("@/services/e-learning/tenancy/database", { namedExports: { systemAcademicDatabase: (institutionId: string) => ({
  department: { findUnique: async () => departmentExists && departmentOwner === institutionId && collegeOwner === institutionId ? department() : null },
  college: { findUnique: async () => collegeOwner === institutionId ? college() : null },
  facultyProfile: profileDelegate("faculty", institutionId), hodProfile: profileDelegate("hod", institutionId), dapuProfile: profileDelegate("dapu", institutionId),
}) } });
mock.module("@/services/institutions/staff-approval/notifications", { namedExports: { notifyStaffReviewers: async () => { events.push("reviewers-notified"); } } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async () => {
  if (wrongOtp) throw Error("Invalid OTP");
  return { pending, release: async () => { events.push("otp-release"); releaseCalls++; } };
} } });
mock.module("@/services/auth/signup-otp/issue-signup-otp", { namedExports: { issueSignupOtp: async (email: string) => { issueCalls++; return { pendingId: "new-pending", email }; } } });
mock.module("@/services/institutions/access", { namedExports: {
  registrationInstitution: async () => ({ institution: { id: "institution-a" }, domain: "staff.example.test", academicAvailable: enabled }),
  saveVerifiedMembership: async (userId: string, _institutionId: string, role: string, status: string) => { events.push("membership-save"); if (failMembership) throw Error("Membership failed"); memberships.set(userId, role); statuses.set(userId, status); },
} });
let verify: typeof import("@/services/auth/staff-signup/verify-staff-signup").verifyStaffSignup;
let start: typeof import("@/services/auth/staff-signup/start-staff-signup").startStaffSignup;
before(async () => {
  ({ verifyStaffSignup: verify } = await import("@/services/auth/staff-signup/verify-staff-signup"));
  ({ startStaffSignup: start } = await import("@/services/auth/staff-signup/start-staff-signup"));
});
beforeEach(() => {
  users.clear(); memberships.clear(); statuses.clear(); Object.values(profiles).forEach(rows => rows.clear()); events.length = 0;
  enabled = true; wrongOtp = false; failMembership = false; failPendingDelete = false; failProfile = false; persistBeforeProfileError = false; failProfileCleanup = false;
  releaseCalls = 0; issueCalls = 0; departmentOwner = "institution-a"; collegeOwner = "institution-a"; departmentExists = true; departmentCode = "EIENG";
  pending = makePending("faculty");
});
// Lecturers and DAPU sign up; HOD is a responsibility DAPU gives a lecturer (roles plan, phase 5).
for (const role of ["faculty", "dapu"] as const) {
  it(`creates only the ${role} profile after verified signup, with institution ownership, waiting for approval`, async () => {
    pending = makePending(role);
    const result = await verify(pending.id, "123456");
    const profile = profiles[role].get(result.userId)!;
    assert.equal(profile.userId, result.userId); assert.equal(profile.institutionId, "institution-a");
    assert.equal(profile.departmentId, role === "dapu" ? undefined : "department-a");
    for (const other of ["faculty", "hod", "dapu"] as const) assert.equal(profiles[other].size, other === role ? 1 : 0);
    // The account is the staff member it asked to be, never a student, and waits for approval.
    assert.equal(users.get(result.userId)!.role, role, "Staff must not get student access while they wait");
    assert.equal(statuses.get(result.userId), "PENDING", "Profile creation must not bypass staff approval");
    assert.equal(users.get(result.userId)!.isAdmin ?? false, false); assert.ok(!["super_admin", "institution_admin"].includes(String(users.get(result.userId)!.role))); assert.equal(memberships.get(result.userId), role);
    assert.deepEqual(events, ["core-create", "membership-save", `profile-create:${role}`, "pending-delete", "reviewers-notified"]);
  });
}
it("creates no academic profiles when the institution has E-Learning disabled", async () => {
  enabled = false;
  for (const role of ["faculty", "dapu"] as const) {
    pending = makePending(role); const result = await verify(pending.id, "123456");
    assert.equal(memberships.get(result.userId), role);
  }
  assert.equal(users.size, 2); for (const rows of Object.values(profiles)) assert.equal(rows.size, 0);
});
it("requires an accepted OTP and a role consistent with the pending request", async () => {
  wrongOtp = true; await assert.rejects(verify(pending.id, "bad")); assert.equal(users.size, 0);
  wrongOtp = false; pending.payload.accountType = "hod";
  await assert.rejects(verify(pending.id, "123456")); assert.equal(users.size, 0);
});
// Sign-up no longer limits departments by code (SIGNUP_SCOPE was replaced by programme years, phase 7),
// so a department of the school is never "newly disallowed"; every other case still applies.
it("revalidates deleted, foreign or unowned departments at OTP verification", async () => {
  const cases = [() => { departmentExists = false; }, () => { departmentOwner = "other-institution"; }, () => { collegeOwner = "other-institution"; }, () => { departmentOwner = null; }];
  for (const change of cases) {
    departmentExists = true; departmentOwner = "institution-a"; collegeOwner = "institution-a"; departmentCode = "EIENG";
    change(); await assert.rejects(verify(pending.id, "123456"));
    assert.equal(users.size, 0); assert.equal(memberships.size, 0); assert.equal(profiles.faculty.size, 0);
  }
});
it("refuses a HOD sign-up and leaves the existing HOD alone", async () => {
  profiles.hod.set("existing-hod", { id: "existing-profile", userId: "existing-hod", institutionId: "institution-a", departmentId: "department-a" });
  pending = makePending("hod"); await assert.rejects(verify(pending.id, "123456"), /isn't valid/);
  assert.equal(users.size, 0); assert.equal(profiles.hod.size, 1); assert.ok(profiles.hod.has("existing-hod"));
});
it("compensates a profile uniqueness race and releases the OTP", async () => {
  failProfile = true;
  await assert.rejects(verify(pending.id, "123456"), /profile already exists/);
  assert.equal(users.size, 0); assert.equal(memberships.size, 0); assert.equal(profiles.faculty.size, 0); assert.equal(releaseCalls, 1);
});
it("removes a profile if the write succeeded but its response was lost", async () => {
  failProfile = true; persistBeforeProfileError = true;
  await assert.rejects(verify(pending.id, "123456"));
  assert.equal(profiles.faculty.size, 0); assert.equal(users.size, 0); assert.equal(releaseCalls, 1);
});
it("cleans each role's profile before deleting a new user if signup completion fails", async () => {
  failPendingDelete = true;
  for (const role of ["faculty", "dapu"] as const) {
    events.length = 0; pending = makePending(role); await assert.rejects(verify(pending.id, "123456"));
    assert.equal(profiles[role].size, 0); assert.equal(users.size, 0); assert.equal(memberships.size, 0);
    assert.ok(events.indexOf(`profile-delete:${role}`) < events.indexOf("core-delete"));
  }
});
it("does not release an OTP or delete the user while profile cleanup is incomplete", async () => {
  failPendingDelete = true; failProfileCleanup = true;
  await assert.rejects(verify(pending.id, "123456"), (error: unknown) => error instanceof Error && "status" in error && error.status === 503);
  assert.equal(users.size, 1); assert.equal(profiles.faculty.size, 1); assert.equal(releaseCalls, 0); assert.ok(!events.includes("core-delete"));
});
it("creates no profile if membership creation fails", async () => {
  failMembership = true; await assert.rejects(verify(pending.id, "123456"));
  assert.equal(users.size, 0); assert.equal(profiles.faculty.size, 0); assert.equal(releaseCalls, 1);
});
// HOD is a responsibility DAPU gives a lecturer (phase 5): nobody signs up as one, full department or not.
it("refuses a HOD sign-up before issuing a new OTP", async () => {
  profiles.hod.set("existing-hod", { id: "existing", userId: "existing-hod", institutionId: "institution-a", departmentId: "department-a" });
  await assert.rejects(start({ institutionId: "institution-a", accountType: "hod" as never, localPart: "staff", firstName: "Staff", lastName: "Applicant", password: "test-password-only", collegeId: "college-a", departmentId: "department-a" }), /Choose Lecturer or DAPU/);
  assert.equal(issueCalls, 0); assert.equal(users.size, 0);
});

it("creates Google staff profiles with no password while retaining role approval", async () => {
  // The account is the role it asked for and its membership waits for approval (phase 5).
  for (const role of ["faculty", "dapu"] as const) {
    pending = makePending(role); pending.authMethod = "google"; pending.passwordHash = null;
    const result = await verify(pending.id, "123456");
    assert.ok(profiles[role].has(result.userId));
    assert.equal(users.get(result.userId)!.password, "");
    assert.equal(users.get(result.userId)!.role, role);
    assert.equal(statuses.get(result.userId), "PENDING");
  }
});

it("creates Microsoft staff profiles with no password while retaining role approval", async () => {
  // The account is the role it asked for and its membership waits for approval (phase 5).
  for (const role of ["faculty", "dapu"] as const) {
    pending = makePending(role); pending.authMethod = "microsoft"; pending.passwordHash = null;
    const result = await verify(pending.id, "123456");
    assert.ok(profiles[role].has(result.userId));
    assert.equal(users.get(result.userId)!.password, "");
    assert.equal(users.get(result.userId)!.role, role);
    assert.equal(statuses.get(result.userId), "PENDING");
    assert.equal(users.get(result.userId)!.isAdmin ?? false, false); assert.ok(!["super_admin", "institution_admin"].includes(String(users.get(result.userId)!.role)));
  }
});
