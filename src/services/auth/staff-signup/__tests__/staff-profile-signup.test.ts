// The last step of lecturer sign-up: what is made, in which order, and what is taken away again when something fails.
import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";

const EMAIL = "ada@staff.example.test";
const users = new Map<string, Record<string, unknown>>(), profiles = new Set<string>(), statuses = new Map<string, string>();
const events: string[] = [];
let fail = "", listed = true;
let row: Record<string, unknown>;

mock.module("@/lib/database/prisma", { namedExports: { prisma: {
  user: {
    create: async ({ data }: { data: Record<string, unknown> & { id: string } }) => {
      if ([...users.values()].some((user) => user.email === data.email)) throw { code: "P2002" };
      events.push("user"); users.set(data.id, data); return data;
    },
    deleteMany: async ({ where }: { where: { id: string } }) => { events.push("user-deleted"); users.delete(where.id); statuses.delete(where.id); return { count: 1 }; },
  },
  pendingSignup: {
    findUnique: async () => ({ ...row }),
    update: async ({ data }: { data: object }) => Object.assign(row, data),
    updateMany: async ({ where, data }: { where: { otpHash: string }; data: object }) => { if (row.otpHash !== where.otpHash) return { count: 0 }; Object.assign(row, data); return { count: 1 }; },
    deleteMany: async () => { if (fail === "finish") throw Error("Simulated completion failure"); events.push("done"); return { count: 1 }; },
  },
} } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async (_id: string, code: string) => {
  if (code !== "123456") throw Error("Invalid OTP");
  return { pending: { ...row }, release: async () => ({ count: 1 }) };
} } });
mock.module("@/services/institutions/access", { namedExports: {
  registrationInstitution: async (_id: string, role: string) => { assert.equal(role, "faculty"); return { institution: { id: "school-a", name: "School A" } }; },
  saveVerifiedMembership: async (userId: string, _school: string, role: string, status: string) => { if (fail === "membership") throw Error("Membership failed"); events.push(`member:${role}`); statuses.set(userId, status); },
} });
mock.module("@/services/auth/staff-signup/lecturer-on-list", { namedExports: {
  findLecturerOnList: async () => { if (!listed) throw Error("School A hasn't added you"); return { id: "record-a", userId: null, firstName: "Ada", lastName: "Obi", otherNames: "Ify", staffId: "S1", department: "Physics" }; },
  // "lost": the write succeeded but its answer never arrived.
  joinStaffRecord: async (_school: string, _record: string, userId: string) => { if (fail === "profile") throw Error("Profile failed"); profiles.add(userId); events.push("profile"); if (fail === "lost" || fail === "stuck") throw Error("Lost answer"); },
  leaveStaffRecord: async (_school: string, userId: string) => { if (fail === "stuck") throw Error("Cleanup failed"); events.push("profile-deleted"); profiles.delete(userId); },
} });
let verify: typeof import("../verify-staff-signup").verifyStaffSignup;
let complete: typeof import("../complete-staff-signup").completeStaffSignup;
before(async () => { ({ verifyStaffSignup: verify } = await import("../verify-staff-signup")); ({ completeStaffSignup: complete } = await import("../complete-staff-signup")); });
beforeEach(() => {
  users.clear(); profiles.clear(); statuses.clear(); events.length = 0; fail = ""; listed = true;
  row = { id: "pending-a", email: EMAIL, role: "faculty", authMethod: "credentials", passwordHash: null, existingUserId: null, otpHash: "code", otpExpiresAt: new Date(Date.now() + 60_000), payload: { institutionId: "school-a" } };
});
const password = "test-password-only";
const confirm = async () => ({ pendingId: "pending-a", token: (await verify("pending-a", "123456")).token, password });

it("shows the lecturer's details after the code, then makes an approved lecturer account from the list", async () => {
  await assert.rejects(verify("pending-a", "000000"));
  const { token, needsPassword, details } = await verify("pending-a", "123456");
  assert.equal(needsPassword, true);
  assert.deepEqual(details, { name: "Ada Ify Obi", email: EMAIL, university: "School A", staffId: "S1", department: "Physics" });
  assert.equal(users.size, 0);
  for (const wrong of [{ token: "guess", password }, { token, password: "short" }]) await assert.rejects(complete({ pendingId: "pending-a", ...wrong }));
  const { userId } = await complete({ pendingId: "pending-a", token, password });
  assert.deepEqual(events, ["user", "member:faculty", "profile", "done"]);
  const user = users.get(userId)!;
  assert.deepEqual([user.firstName, user.lastName, user.role, statuses.get(userId)], ["Ada", "Obi", "faculty", "APPROVED"]);
  assert.ok(user.password && user.password !== password);
  await assert.rejects(complete({ pendingId: "pending-a", token, password }), /expired/);
  assert.equal(users.size, 1);
});
it("makes nothing if they left the list, or the sign-up was for another role", async () => {
  const input = await confirm();
  listed = false; await assert.rejects(complete(input), /hasn't added you/);
  listed = true; row.role = "dapu"; await assert.rejects(complete(input), /start again/);
  assert.equal(users.size, 0); assert.deepEqual(events, []);
});
for (const step of ["membership", "profile", "lost", "finish"]) it(`takes everything away and lets them retry when it fails at: ${step}`, async () => {
  const input = await confirm();
  fail = step; await assert.rejects(complete(input));
  assert.deepEqual([users.size, profiles.size, statuses.size], [0, 0, 0]);
  assert.ok(events.indexOf("profile-deleted") < events.indexOf("user-deleted"), "the profile goes before its account");
  fail = ""; await complete(input);
  assert.deepEqual([users.size, profiles.size], [1, 1]);
});
it("keeps the account and refuses a retry while its profile couldn't be cleaned up", async () => {
  const input = await confirm();
  fail = "stuck";
  await assert.rejects(complete(input), (error: unknown) => (error as { status?: number }).status === 503);
  assert.equal(users.size, 1); fail = "";
  await assert.rejects(complete(input), /expired/);
});
