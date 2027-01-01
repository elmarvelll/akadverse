import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// What the session claims and what the database says are set separately: the
// checks must follow the database every time.
let session: { user: { id: string; email: string; role: string } } | null = null;
let databaseUser: { role: string; disabledAt: Date | null; institutionMembership?: { institutionId: string; isActive: boolean } | null } | null = null;
let lookups = 0;
mock.module("next-auth", { namedExports: { getServerSession: async () => session } });
mock.module("@/auth", { namedExports: { authOptions: {} } });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: { findUnique: async () => { lookups++; return databaseUser; } } } } });
let requireSuperAdmin: typeof import("@/lib/admin").requireSuperAdmin;
let requireInstitutionAdmin: typeof import("@/lib/admin").requireInstitutionAdmin;
let marketplaceGuard: typeof import("@/lib/marketplace-admin").requireSuperAdmin;
let Layout: typeof import("@/features/admin/layouts/AdminAccessLayout").default;
before(async () => {
  ({ requireSuperAdmin, requireInstitutionAdmin } = await import("@/lib/admin"));
  ({ requireSuperAdmin: marketplaceGuard } = await import("@/lib/marketplace-admin"));
  ({ default: Layout } = await import("@/features/admin/layouts/AdminAccessLayout"));
});
const forbidden = (error: unknown) => error instanceof Error && "status" in error && error.status === 403;

it("allows a super admin whose database role is super_admin, whatever the session claims", async () => {
  databaseUser = { role: "super_admin", disabledAt: null };
  for (const role of ["student", "faculty", "super_admin"]) {
    session = { user: { id: "super-admin", email: "operator@example.test", role } };
    assert.equal((await requireSuperAdmin()).user.id, "super-admin");
  }
  assert.equal(marketplaceGuard, requireSuperAdmin);
});

it("refuses a session that claims super_admin when the database says otherwise", async () => {
  session = { user: { id: "claims-admin", email: "operator@example.test", role: "super_admin" } };
  for (const role of ["student", "faculty", "hod", "dapu", "institution_admin"]) {
    databaseUser = { role, disabledAt: null };
    await assert.rejects(requireSuperAdmin(), forbidden);
  }
  databaseUser = null;
  await assert.rejects(requireSuperAdmin(), forbidden);
});

it("refuses a disabled super admin, and a demoted one on the very next request", async () => {
  session = { user: { id: "super-admin", email: "operator@example.test", role: "super_admin" } };
  databaseUser = { role: "super_admin", disabledAt: new Date() };
  await assert.rejects(requireSuperAdmin(), forbidden);
  databaseUser = { role: "super_admin", disabledAt: null };
  await requireSuperAdmin();
  databaseUser = { role: "student", disabledAt: null };
  await assert.rejects(requireSuperAdmin(), forbidden);
});

it("requires authentication before querying admin permission", async () => {
  session = null;
  const before = lookups;
  await assert.rejects(requireSuperAdmin(), (error: unknown) => error instanceof Error && "status" in error && error.status === 401);
  await assert.rejects(requireInstitutionAdmin(), (error: unknown) => error instanceof Error && "status" in error && error.status === 401);
  assert.equal(lookups, before);
});

it("allows only active institution admins into the institution admin check, and returns their institution", async () => {
  session = { user: { id: "ict", email: "ict@example.test", role: "institution_admin" } };
  databaseUser = { role: "institution_admin", disabledAt: null, institutionMembership: { institutionId: "inst-1", isActive: true } };
  assert.equal((await requireInstitutionAdmin()).institutionId, "inst-1");
  databaseUser = { role: "institution_admin", disabledAt: null, institutionMembership: null };
  assert.equal((await requireInstitutionAdmin()).institutionId, null);
  databaseUser = { role: "institution_admin", disabledAt: new Date(), institutionMembership: null };
  await assert.rejects(requireInstitutionAdmin(), forbidden);
  for (const role of ["super_admin", "student", "faculty", "dapu"]) {
    databaseUser = { role, disabledAt: null, institutionMembership: { institutionId: "inst-1", isActive: true } };
    await assert.rejects(requireInstitutionAdmin(), forbidden);
  }
});

it("keeps admin page content behind a fresh server-side check", async () => {
  const children = React.createElement("section", null, "PRIVATE_ADMIN_CONTENT");
  session = { user: { id: "operator", email: "operator@example.test", role: "super_admin" } };
  databaseUser = { role: "super_admin", disabledAt: null };
  assert.equal(await Layout({ children }), children);
  databaseUser = { role: "student", disabledAt: null };
  const denied = renderToStaticMarkup(await Layout({ children }));
  assert.match(denied, /Admin access required/);
  assert.doesNotMatch(denied, /PRIVATE_ADMIN_CONTENT/);
});
