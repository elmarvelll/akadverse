import "../../../../tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";

type Member = { userId: string; institutionId: string; requestedRole: string; isActive: boolean; emailVerifiedAt: Date | null };
type User = { id: string; role: string; email: string; password: string };
const institutions = new Map<string, { id: string; isApproved: boolean; isActive: boolean; defaultDomain: string; roleDomains: { role: string; customDomain: string }[]; elearningEnabled: boolean }>();
const users = new Map<string, User>();
const members = new Map<string, Member>();
const profiles = new Map<string, string>();
let transactions = 0;
let changeBeforeTransaction: (() => void) | undefined;
const core = {
  institution: { findUnique: async ({ where }: { where: { id: string } }) => institutions.get(where.id) ?? null },
  user: { findUnique: async ({ where }: { where: { id: string } }) => {
    const user = users.get(where.id);
    return user ? { ...user, institutionMembership: members.get(where.id) ?? null } : null;
  } },
  institutionMembership: { upsert: async ({ where, create }: { where: { userId: string }; create: Omit<Member, "isActive"> }) => {
    if (!members.has(where.userId)) members.set(where.userId, { ...create, isActive: true });
    return members.get(where.userId)!;
  } },
  $transaction: async (fn: (tx: unknown) => Promise<unknown>) => {
    transactions++;
    changeBeforeTransaction?.();
    const snapshot = structuredClone(members);
    try { return await fn(core); }
    catch (error) { members.clear(); for (const [id, member] of snapshot) members.set(id, member); throw error; }
  },
};
// Every academic profile has a school (phase 2 step 4); the backfill counts only the selected school's.
const academicProfile = { count: async ({ where }: { where: { userId: string; institutionId: string } }) =>
  profiles.has(where.userId) && where.institutionId === profiles.get(where.userId) ? 1 : 0 };
mock.module("@/lib/database/prisma", { namedExports: { prisma: core } });
mock.module("@/lib/database/elearning", { namedExports: { elearningDb: {
  studentProfile: academicProfile, facultyProfile: academicProfile, hodProfile: academicProfile, dapuProfile: academicProfile,
} } });
let backfill: typeof import("./membership-backfill.service").backfillInstitutionMemberships;
before(async () => { ({ backfillInstitutionMemberships: backfill } = await import("./membership-backfill.service")); });
beforeEach(() => {
  institutions.clear(); users.clear(); members.clear(); profiles.clear(); transactions = 0; changeBeforeTransaction = undefined;
  for (const id of ["university-a", "university-b"]) institutions.set(id, { id, isApproved: true, isActive: true, defaultDomain: "university.example.test", roleDomains: [{ role: "student", customDomain: "students.example.test" }], elearningEnabled: false });
  users.set("reviewed-user", { id: "reviewed-user", role: "student", email: "person@students.example.test", password: "preserved-hash" });
  profiles.set("reviewed-user", "university-b");
});
it("uses only the explicitly selected institution and stays dry-run by default", async () => {
  const plan = await backfill("university-b", ["reviewed-user"]);
  assert.equal(plan.institutionId, "university-b"); assert.equal(plan.eligible, 1);
  assert.equal(plan.ambiguous, 0); assert.equal(transactions, 0); assert.equal(members.size, 0);
});
it("refuses missing, invalid, nonexistent, suspended or unapproved targets without choosing a fallback", async () => {
  for (const id of ["", " university-a", "missing", "x".repeat(101)]) await assert.rejects(backfill(id, []));
  institutions.get("university-a")!.isActive = false;
  await assert.rejects(backfill("university-a", []));
  institutions.get("university-a")!.isActive = true; institutions.get("university-a")!.isApproved = false;
  await assert.rejects(backfill("university-a", []));
  assert.equal(members.size, 0); assert.equal(transactions, 0);
});
it("links idempotently without changing credentials, profiles, domains or feature flags", async () => {
  const before = structuredClone({ users, profiles, institutions });
  for (let n = 0; n < 2; n++) await backfill("university-b", ["reviewed-user"], true);
  assert.equal(members.size, 1); assert.equal(members.get("reviewed-user")!.institutionId, "university-b");
  assert.deepEqual({ users, profiles, institutions }, before);
});
it("refuses a wrong domain, missing profile or profile owned by another institution", async () => {
  users.get("reviewed-user")!.email = "person@university.example.test";
  await assert.rejects(backfill("university-a", ["reviewed-user"], true));
  users.get("reviewed-user")!.email = "person@students.example.test";
  profiles.delete("reviewed-user");
  await assert.rejects(backfill("university-a", ["reviewed-user"], true));
  profiles.set("reviewed-user", "university-b");
  await assert.rejects(backfill("university-a", ["reviewed-user"], true));
  assert.equal(transactions, 0); assert.equal(members.size, 0);
});
it("never reassigns, reactivates, verifies or changes an existing incompatible membership", async () => {
  for (const overrides of [{ institutionId: "university-b" }, { requestedRole: "hod" }, { isActive: false }, { emailVerifiedAt: null }]) {
    const member = { userId: "reviewed-user", institutionId: "university-a", requestedRole: "student", isActive: true, emailVerifiedAt: new Date(), ...overrides };
    members.set("reviewed-user", member);
    await assert.rejects(backfill("university-a", ["reviewed-user"], true));
    assert.deepEqual(members.get("reviewed-user"), member);
  }
});
it("rechecks institution settings and identities before writing", async () => {
  changeBeforeTransaction = () => { institutions.get("university-a")!.roleDomains = []; };
  await assert.rejects(backfill("university-a", ["reviewed-user"], true));
  assert.equal(members.size, 0);
});
it("rejects duplicate or malformed manifests instead of performing partial writes", async () => {
  await assert.rejects(backfill("university-a", ["reviewed-user", "reviewed-user"], true));
  await assert.rejects(backfill("university-a", [""], true));
  await assert.rejects(backfill("university-a", ["reviewed-user", "missing"], true));
  assert.equal(members.size, 0); assert.equal(transactions, 0);
});
