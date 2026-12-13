// The sign-up email rule: any university, no personal mailboxes, and no way to become an administrator by choosing a
// domain. No database: prisma and the OTP storage are faked.
import "../helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { isInstitutionalEmail, isValidEmail } from "@/lib/account-domains";

type Pending = { id: string; email: string; role: string; payload: unknown; passwordHash: string; firstName: string; lastName: string };
let pending: Pending | null = null;
const created: { email: string; role?: string; isAdmin: boolean }[] = [];
const issued: { email: string; role: string }[] = [];
mock.module("@/lib/prisma", { namedExports: { prisma: {
  user: { findUnique: async () => null, create: async ({ data }: { data: (typeof created)[number] }) => { created.push(data); return data; }, deleteMany: async () => ({}) },
  pendingSignup: { deleteMany: async () => ({}) },
} } });
mock.module("@/lib/db/elearning", { namedExports: { elearningDb: {} } });
mock.module("@/services/auth/signup-otp/issue-signup-otp", { namedExports: { issueSignupOtp: async (email: string, d: { role: string }) => { issued.push({ email, role: d.role }); return { pendingId: "p", email }; } } });
mock.module("@/services/auth/signup-otp/claim-signup-otp", { namedExports: { claimSignupOtp: async () => ({ pending, release: async () => {} }) } });

let requireSignupEmail: typeof import("@/services/auth/signup-email").requireSignupEmail;
let startStaffSignup: typeof import("@/services/auth/staff-signup/start-staff-signup").startStaffSignup;
let verifyStaffSignup: typeof import("@/services/auth/staff-signup/verify-staff-signup").verifyStaffSignup;
let verifyStudentSignup: typeof import("@/services/auth/student-signup/verify-student-signup").verifyStudentSignup;
let roleGrantedAtSignup: typeof import("@/services/auth/staff-signup/staff-role").roleGrantedAtSignup;
before(async () => {
  ({ requireSignupEmail } = await import("@/services/auth/signup-email"));
  ({ startStaffSignup } = await import("@/services/auth/staff-signup/start-staff-signup"));
  ({ verifyStaffSignup } = await import("@/services/auth/staff-signup/verify-staff-signup"));
  ({ verifyStudentSignup } = await import("@/services/auth/student-signup/verify-student-signup"));
  ({ roleGrantedAtSignup } = await import("@/services/auth/staff-signup/staff-role"));
});
beforeEach(() => { pending = null; created.length = 0; issued.length = 0; });
const staff = { accountType: "dapu" as const, firstName: "Ada", lastName: "Okafor", password: "long-enough-1" };
const pendingFor = (email: string, role: string, payload: unknown): Pending => ({ id: "p", email, role, payload, passwordHash: "hash", firstName: "Ada", lastName: "Okafor" });

it("accepts institutional addresses from any university, normalized", () => {
  for (const email of ["ada@stu.cu.edu.ng", "ada@live.unilag.edu.ng", "ada.o@student.example.ac.uk", "ada@mit.edu"]) assert.equal(requireSignupEmail(email), email);
  assert.equal(requireSignupEmail("  Ada@MIT.edu "), "ada@mit.edu");
});
it("refuses personal mailboxes and malformed addresses", () => {
  for (const email of ["a@gmail.com", "a@yahoo.com", "a@yahoo.co.uk", "a@outlook.com", "a@hotmail.fr", "a@live.com", "a@icloud.com"]) {
    assert.equal(isInstitutionalEmail(email), false, email); assert.throws(() => requireSignupEmail(email), /not a personal one/);
  }
  for (const email of ["", "ada", "ada@", "@mit.edu", "ada@mit", "a@b@mit.edu", "a b@mit.edu", "ada@mit.edu\nbcc:x@y.com", "ada@-mit.edu", undefined, null, {}]) {
    assert.throws(() => requireSignupEmail(email), /full institutional email/, String(email));
  }
  assert.equal(isValidEmail(`a@${"x".repeat(60)}.${"y".repeat(60)}.${"z".repeat(60)}.${"w".repeat(60)}.${"v".repeat(20)}.edu`), false);
});
it("never lets the platform admin's name be signed up at a new domain", async () => {
  assert.throws(() => requireSignupEmail("marvelousifezue31@evil.edu"), /can't be used/);
  assert.equal(requireSignupEmail("marvelousifezue31@stu.cu.edu.ng"), "marvelousifezue31@stu.cu.edu.ng");
  await assert.rejects(startStaffSignup({ ...staff, email: "Marvelousifezue31@evil.edu" }), /can't be used/);
  pending = pendingFor("marvelousifezue31@evil.edu", "dapu", { accountType: "dapu" });
  await assert.rejects(verifyStaffSignup("p", "123456"), /can't be used/);
  assert.equal(issued.length + created.length, 0);
});
it("staff sign-up uses the typed address and grants neither a staff role nor admin", async () => {
  await startStaffSignup({ ...staff, email: "Registrar@Example.edu" });
  assert.deepEqual(issued, [{ email: "registrar@example.edu", role: "dapu" }]);
  pending = pendingFor("registrar@example.edu", "dapu", { accountType: "dapu", departmentId: null, location: null });
  await verifyStaffSignup("p", "123456");
  assert.equal(created.length, 1); assert.equal(created[0].role, undefined); assert.equal(created[0].isAdmin, false);
});
it("a sign-up can only be finished by the flow that started it", async () => {
  pending = pendingFor("ada@example.edu", "student", { matricNumber: "1" });
  await assert.rejects(verifyStaffSignup("p", "123456"), /isn't valid/);
  pending = pendingFor("ada@example.edu", "dapu", { accountType: "dapu" });
  await assert.rejects(verifyStudentSignup("p", "123456"), /isn't valid/);
  assert.equal(created.length, 0);
});
it("the development role exception is tied to the test account's own addresses", () => {
  assert.equal(roleGrantedAtSignup("marvelousifezue31@faculty.cu.edu.ng"), "faculty");
  assert.equal(roleGrantedAtSignup("marvelousifezue31@hodeie.cu.stu.ng"), "hod");
  for (const email of ["marvelousifezue31@stu.cu.edu.ng", "marvelousifezue31@faculty.example.edu", "ada@faculty.cu.edu.ng"]) assert.equal(roleGrantedAtSignup(email), null);
});
