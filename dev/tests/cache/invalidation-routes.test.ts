import "../helpers/env";
import { after, before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
let invalidations = 0, admin = true, signedIn = true;
const originalSecret = process.env.SIGNUP_CACHE_WEBHOOK_SECRET;
mock.module("@/lib/cache/institutions/invalidation.server", { namedExports: { invalidateInstitutionSignupCache: () => { invalidations++; } } });
mock.module("next-auth", { namedExports: { getServerSession: async () => signedIn ? { user: { id: "operator" } } : null } });
mock.module("@/auth", { namedExports: { authOptions: {} } });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: { findUnique: async () => ({ isAdmin: admin }) } } } });
let webhook: typeof import("@/app/api/webhooks/signup-cache/route").POST;
let manual: typeof import("@/app/api/admin/signup-cache/route").POST;
before(async () => { ({ POST: webhook } = await import("@/app/api/webhooks/signup-cache/route")); ({ POST: manual } = await import("@/app/api/admin/signup-cache/route")); });
beforeEach(() => { invalidations = 0; admin = true; signedIn = true; process.env.SIGNUP_CACHE_WEBHOOK_SECRET = "private-test-webhook-secret"; });
after(() => { if (originalSecret === undefined) delete process.env.SIGNUP_CACHE_WEBHOOK_SECRET; else process.env.SIGNUP_CACHE_WEBHOOK_SECRET = originalSecret; });
const event = { type: "UPDATE", schema: "public", table: "Institution" };
const request = (secret?: string, body: unknown = event) => new Request("https://akadverse.test/api/webhooks/signup-cache", { method: "POST", headers: { "content-type": "application/json", ...(secret ? { "x-signup-cache-secret": secret } : {}) }, body: JSON.stringify(body) });
it("fails closed when unconfigured or presented with a wrong webhook secret", async () => {
  delete process.env.SIGNUP_CACHE_WEBHOOK_SECRET;
  assert.equal((await webhook(request())).status, 503);
  process.env.SIGNUP_CACHE_WEBHOOK_SECRET = "private-test-webhook-secret";
  for (const secret of [undefined, "wrong", "x".repeat(27)]) assert.equal((await webhook(request(secret))).status, 401);
  assert.equal(invalidations, 0);
});
it("accepts only relevant public table events after authentication", async () => {
  const secret = process.env.SIGNUP_CACHE_WEBHOOK_SECRET!;
  for (const body of [null, {}, { ...event, schema: "private" }, { ...event, table: "User" }, { ...event, type: "READ" }]) assert.equal((await webhook(request(secret, body))).status, 400);
  assert.equal(invalidations, 0);
  for (const table of ["Institution", "InstitutionRoleDomain", "AcademicFaculty", "Department", "Program"]) {
    for (const type of ["INSERT", "UPDATE", "DELETE"]) {
      assert.equal((await webhook(request(secret, { ...event, table, type }))).status, 200);
    }
  }
  assert.equal(invalidations, 15);
});
it("protects manual invalidation with current admin status and same-origin checks", async () => {
  const req = (origin?: string) => new Request("https://akadverse.test/api/admin/signup-cache", { method: "POST", headers: origin ? { origin } : {} });
  signedIn = false; assert.equal((await manual(req("https://akadverse.test"))).status, 401);
  signedIn = true; admin = false; assert.equal((await manual(req("https://akadverse.test"))).status, 403);
  admin = true; assert.equal((await manual(req())).status, 403); assert.equal((await manual(req("https://evil.test"))).status, 403);
  assert.equal(invalidations, 0); assert.equal((await manual(req("https://akadverse.test"))).status, 200); assert.equal(invalidations, 1);
});
