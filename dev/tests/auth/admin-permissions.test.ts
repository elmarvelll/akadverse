import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

let session: { user: { id: string; email: string; role: string; isAdmin: boolean } } | null = null;
let databaseFlag: boolean | null = false;
let lookups = 0;
mock.module("next-auth", { namedExports: { getServerSession: async () => session } });
mock.module("@/auth", { namedExports: { authOptions: {} } });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: { findUnique: async () => {
  lookups++;
  return databaseFlag === null ? null : { isAdmin: databaseFlag, email: "marvelousifezue31@example.test" };
} } } } });
let requireAdmin: typeof import("@/lib/admin").requireAdmin;
let marketplaceGuard: typeof import("@/lib/marketplace-admin").requireAdmin;
let Layout: typeof import("@/features/admin/layouts/AdminAccessLayout").default;
before(async () => {
  ({ requireAdmin } = await import("@/lib/admin"));
  ({ requireAdmin: marketplaceGuard } = await import("@/lib/marketplace-admin"));
  ({ default: Layout } = await import("@/features/admin/layouts/AdminAccessLayout"));
});
it("uses the database flag for every role, regardless of a stale session flag", async () => {
  databaseFlag = true;
  for (const role of ["student", "faculty", "hod", "dapu"]) {
    session = { user: { id: "flagged-user", email: "operator@example.test", role, isAdmin: false } };
    assert.equal((await requireAdmin()).user.id, "flagged-user");
  }
  assert.equal(marketplaceGuard, requireAdmin);
});
it("rejects revoked grants, privileged-looking email names, missing users regardless of academic role", async () => {
  session = { user: { id: "revoked-user", email: "marvelousifezue31@example.test", role: "faculty", isAdmin: true } };
  for (const flag of [false, null]) {
    databaseFlag = flag;
    await assert.rejects(requireAdmin(), (error: unknown) => error instanceof Error && "status" in error && error.status === 403);
  }
  databaseFlag = true;
  await requireAdmin();
  databaseFlag = false;
  await assert.rejects(requireAdmin(), (error: unknown) => error instanceof Error && "status" in error && error.status === 403);
});
it("requires authentication before querying admin permission", async () => {
  session = null;
  const before = lookups;
  await assert.rejects(requireAdmin(), (error: unknown) => error instanceof Error && "status" in error && error.status === 401);
  assert.equal(lookups, before);
});
it("keeps admin page content behind a fresh server-side grant check", async () => {
  const children = React.createElement("section", null, "PRIVATE_ADMIN_CONTENT");
  session = { user: { id: "operator", email: "operator@example.test", role: "faculty", isAdmin: true } };
  databaseFlag = true;
  assert.equal(await Layout({ children }), children);
  databaseFlag = false;
  const denied = renderToStaticMarkup(await Layout({ children }));
  assert.match(denied, /Admin access required/);
  assert.doesNotMatch(denied, /PRIVATE_ADMIN_CONTENT/);
});
