import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
let flag = false;
let updates = 0;
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: {
  findUnique: async () => ({ id: "operator", email: "marvelousifezue31@example.test", firstName: "Operator", lastName: "Test", role: "faculty", isAdmin: flag, institutionMembership: null }),
  update: async () => { updates++; throw Error("Login must not grant admin permission"); },
} }, corePrismaMatchesCurrentEnvironment: () => true } });
let options: typeof import("@/auth").authOptions;
before(async () => { ({ authOptions: options } = await import("@/auth")); });
const token = (): JWT => ({ id: "operator", role: "faculty", firstName: "Operator", isAdmin: false });
it("does not grant or persist admin permission based on an email name", async () => {
  flag = false;
  const result = await options.callbacks!.jwt!({ token: token(), user: { id: "operator", email: "marvelousifezue31@example.test" }, account: null });
  assert.equal(result.isAdmin, false);
  assert.equal(updates, 0);
});
it("refreshes grants and revocations from the database without trusting a client update", async () => {
  const current = token();
  for (const allowed of [true, false]) {
    flag = allowed;
    const result = await options.callbacks!.jwt!({ token: current, user: { id: "operator" }, account: null, trigger: "update", session: { user: { isAdmin: !allowed } } });
    assert.equal(result.isAdmin, allowed);
  }
});
it("publishes only the admin flag from the authenticated token", async () => {
  for (const allowed of [false, true]) {
    const current = { ...token(), email: "marvelousifezue31@example.test", isAdmin: allowed };
    const session: Session = { expires: "2099-01-01", user: { id: "operator", firstName: "Operator", name: "Operator Test", email: current.email, role: "faculty", isAdmin: false } };
    await options.callbacks!.session!({ session, token: current, user: { id: "operator", email: current.email, emailVerified: null }, newSession: {}, trigger: "update" });
    assert.equal(session.user.isAdmin, allowed);

  }
});

it("invalidates tokens from the removed passwordless test provider", async () => {
  await assert.rejects(async () => options.callbacks!.jwt!({ token: { ...token(), devLogin: true }, user: { id: "operator" }, account: null }), /SessionRequired/);
});
