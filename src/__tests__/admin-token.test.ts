import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";

// The database row the callbacks read; each test sets what it needs.
let row: { role: string; disabledAt: Date | null } | null = { role: "faculty", disabledAt: null };
let updates = 0;
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: {
  findUnique: async () => row && ({ id: "operator", email: "marvelousifezue31@example.test", firstName: "Operator", lastName: "Test", ...row, institutionMembership: null }),
  update: async () => { updates++; throw Error("Signing in must not change the account"); },
} }, corePrismaMatchesCurrentEnvironment: () => true } });
let options: typeof import("@/auth").authOptions;
before(async () => { ({ authOptions: options } = await import("@/auth")); });
const HOUR = 60 * 60 * 1000;
const token = (extra: Partial<JWT> = {}): JWT => ({ id: "operator", role: "faculty", firstName: "Operator", ...extra });
const credentials = { provider: "credentials", type: "credentials" as const, providerAccountId: "operator" };
const google = { provider: "google", type: "oauth" as const, providerAccountId: "operator" };
const signIn = (account: typeof credentials | typeof google) => options.callbacks!.jwt!({ token: token(), user: { id: "operator", email: "marvelousifezue31@example.test" }, account });
const refresh = (current: JWT) => options.callbacks!.jwt!({ token: current, user: { id: "operator" }, account: null, trigger: "update", session: { user: { role: "super_admin" } } });

it("takes the role from the database at sign-in, never from an email name, and changes nothing", async () => {
  row = { role: "faculty", disabledAt: null };
  const result = await signIn(credentials);
  assert.equal(result.role, "faculty");
  assert.equal(typeof result.authAt, "number");
  assert.equal(updates, 0);
});

it("refreshes the role from the database on every read, ignoring what the client sends", async () => {
  row = { role: "student", disabledAt: null };
  assert.equal((await refresh(token({ role: "faculty" }))).role, "student");
  row = { role: "dapu", disabledAt: null };
  assert.equal((await refresh(token({ role: "student" }))).role, "dapu");
});

it("ends the session of a disabled or deleted account on the next read", async () => {
  for (const current of [{ role: "super_admin", disabledAt: new Date() }, null]) {
    row = current;
    await assert.rejects(async () => refresh(token({ role: "super_admin", authAt: Date.now() })), /SessionRequired/);
  }
  row = { role: "student", disabledAt: new Date() };
  await assert.rejects(async () => signIn(credentials), /SessionRequired/);
});

it("gives admins a password-only session that ends 12 hours after sign-in", async () => {
  for (const role of ["super_admin", "institution_admin"]) {
    row = { role, disabledAt: null };
    await assert.rejects(async () => signIn(google), /SessionRequired/);
    const fresh = await signIn(credentials);
    assert.equal(fresh.role, role);
    assert.equal((await refresh(token({ role: role as JWT["role"], authAt: Date.now() - 11 * HOUR }))).role, role);
    await assert.rejects(async () => refresh(token({ role: role as JWT["role"], authAt: Date.now() - 12 * HOUR - 1000 })), /SessionRequired/);
    // Sessions from before this release have no sign-in time and must sign in again.
    await assert.rejects(async () => refresh(token({ role: role as JWT["role"] })), /SessionRequired/);
  }
});

it("turns a session into an admin one only through a fresh password sign-in", async () => {
  // A student promoted to super admin while signed in has no admin sign-in time.
  row = { role: "super_admin", disabledAt: null };
  await assert.rejects(async () => refresh(token({ role: "student" })), /SessionRequired/);
});

it("publishes the role and no admin flag on the session", async () => {
  const current = { ...token({ role: "super_admin", authAt: Date.now() }), email: "marvelousifezue31@example.test" };
  const session: Session = { expires: "2099-01-01", user: { id: "operator", firstName: "Operator", name: "Operator Test", email: current.email, role: "student" } };
  await options.callbacks!.session!({ session, token: current, user: { id: "operator", email: current.email, emailVerified: null }, newSession: {}, trigger: "update" });
  assert.equal(session.user.role, "super_admin");
  assert.equal("isAdmin" in session.user, false);
});

it("refuses Google and Microsoft sign-in for admins and disabled accounts, and allows it for members", async () => {
  const google = { provider: "google", type: "oauth" as const, providerAccountId: "g" };
  const microsoft = { provider: "azure-ad", type: "oauth" as const, providerAccountId: "m" };
  const googleProfile = { email: "marvelousifezue31@example.test", email_verified: true };
  const tenant = "11111111-2222-3333-4444-555555555555";
  const microsoftProfile = { email: "marvelousifezue31@example.test", tid: tenant, oid: "object-id", sub: "subject", xms_edov: true };
  const originalTenant = process.env.AZURE_AD_TENANT_ID;
  process.env.AZURE_AD_TENANT_ID = tenant;
  for (const [current, expected] of [[{ role: "super_admin", disabledAt: null }, "/login?error=password_only"], [{ role: "institution_admin", disabledAt: null }, "/login?error=password_only"], [{ role: "student", disabledAt: new Date() }, "/login?error=password_only"], [{ role: "student", disabledAt: null }, true]] as const) {
    row = current;
    const user = { id: "operator", email: "marvelousifezue31@example.test", name: "Operator Test" };
    assert.equal(await options.callbacks!.signIn!({ user, account: google, profile: googleProfile }), expected, `google ${current.role}`);
    assert.equal(await options.callbacks!.signIn!({ user: { ...user }, account: microsoft, profile: microsoftProfile }), expected, `microsoft ${current.role}`);
  }
  if (originalTenant === undefined) delete process.env.AZURE_AD_TENANT_ID; else process.env.AZURE_AD_TENANT_ID = originalTenant;
});

it("invalidates tokens from the removed passwordless test provider", async () => {
  await assert.rejects(async () => options.callbacks!.jwt!({ token: { ...token(), devLogin: true }, user: { id: "operator" }, account: null }), /SessionRequired/);
});
