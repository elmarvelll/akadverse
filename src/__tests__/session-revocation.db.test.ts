// Sessions from before User.sessionsRevokedAt are refused on their next read (src/auth.ts jwt callback).
// Runs the real flows against the test database: disable, enable, password reset and sign-in.
import "@tests/helpers/env";
import { after, afterEach, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { JWT } from "next-auth/jwt";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { authOptions } from "@/auth";
import { disableSuperAdmin, enableSuperAdmin } from "@/services/admin/super-admins";
import { startPasswordReset } from "@/services/auth/password-reset/issue-reset-otp";
import { completePasswordReset } from "@/services/auth/password-reset/complete-password-reset";

const PASSWORD = "first password long enough";
const created: { id: string; email: string }[] = [];
type Authorize = (credentials: Record<string, string>, request: unknown) => Promise<{ id: string; email: string } | null>;
const credentials = authOptions.providers.find(p => p.id === "credentials") as unknown as { options: { authorize: Authorize } };
const jwt = authOptions.callbacks!.jwt! as unknown as (params: { token: JWT; user?: { email: string }; account?: { provider: string } | null }) => Promise<JWT>;
// Each step happens at least a few milliseconds after the one before, as in real use.
const later = () => new Promise(resolve => setTimeout(resolve, 5));

async function account(role: Role) {
  const email = `revoke-${randomUUID().slice(0, 8)}@example.test`;
  const user = await prisma.user.create({ data: { firstName: "Revoke", lastName: "Test", email, role, isAdmin: role === "super_admin", password: await bcrypt.hash(PASSWORD, 4) } });
  created.push(user);
  return user;
}
// A full password sign-in: the credentials check, then the token NextAuth stores in the cookie.
async function signIn(email: string, password = PASSWORD): Promise<JWT> {
  const user = await credentials.options.authorize({ email, password }, {});
  assert.ok(user, `${email} could not sign in`);
  return jwt({ token: {} as JWT, user: { email }, account: { provider: "credentials" } });
}
// A later session read, as on every request.
const read = (token: JWT) => jwt({ token: { ...token }, account: null });
const refused = (token: JWT) => assert.rejects(read(token), /SessionRequired/);
async function resetPassword(email: string, password: string) {
  let code = "";
  const { resetId } = await startPasswordReset(email, async (_to: string, sent: string) => { code = sent; });
  await completePasswordReset({ resetId, code, password });
}

afterEach(async () => {
  const done = created.splice(0);
  await prisma.adminActionLog.deleteMany({ where: { targetId: { in: done.map(u => u.id) } } });
  await prisma.passwordReset.deleteMany({ where: { email: { in: done.map(u => u.email) } } });
  await prisma.user.deleteMany({ where: { id: { in: done.map(u => u.id) } } });
});
after(() => prisma.$disconnect());

it("keeps a session from before a disable refused after the account is enabled, and a new sign-in works", async () => {
  const actor = await account("super_admin");
  const target = await account("super_admin");
  const before = await signIn(target.email);
  await read(before);
  await later();
  await disableSuperAdmin(target.id, actor.id);
  await refused(before);
  await enableSuperAdmin(target.email);
  const row = await prisma.user.findUniqueOrThrow({ where: { id: target.id } });
  assert.equal(row.disabledAt, null);
  assert.ok(row.sessionsRevokedAt, "enabling never clears sessionsRevokedAt");
  await refused(before);
  await later();
  const fresh = await signIn(target.email);
  assert.equal((await read(fresh)).id, target.id);
});

it("refuses an admin's session from before a password reset, and the new password signs in", async () => {
  const admin = await account("super_admin");
  const before = await signIn(admin.email);
  await later();
  await resetPassword(admin.email, "second password long enough");
  assert.ok((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).sessionsRevokedAt);
  await refused(before);
  await later();
  const fresh = await signIn(admin.email, "second password long enough");
  assert.equal((await read(fresh)).id, admin.id);
});

it("refuses a session at or before sessionsRevokedAt, including one with no recorded sign-in time", async () => {
  const member = await account("student");
  const signedIn = await signIn(member.email);
  await prisma.user.update({ where: { id: member.id }, data: { sessionsRevokedAt: new Date(signedIn.authAt as number) } });
  await refused(signedIn);
  const noSignInTime = { ...signedIn };
  delete noSignInTime.authAt;
  await refused(noSignInTime);
  await refused({ ...signedIn, authAt: "not a time" } as unknown as JWT);
  assert.equal((await read({ ...signedIn, authAt: (signedIn.authAt as number) + 1 })).id, member.id, "a session from after it is kept");
});

it("leaves students with no sessionsRevokedAt unaffected, even after a password reset", async () => {
  const student = await account("student");
  const signedIn = await signIn(student.email);
  const olderCookie = { ...signedIn };
  delete olderCookie.authAt;
  assert.equal((await read(signedIn)).id, student.id);
  assert.equal((await read(olderCookie)).id, student.id, "a cookie from before sign-in times were recorded still works");
  await later();
  await resetPassword(student.email, "second password long enough");
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: student.id } })).sessionsRevokedAt, null);
  assert.equal((await read(signedIn)).id, student.id);
});
