import "../helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";

let transactionOpen = false;
const cacheInvalidations: (string | undefined)[] = [];
mock.module("@/lib/cache/institutions/invalidation.server", { namedExports: { invalidateInstitutionSignupCache: (id?: string) => {
  assert.equal(transactionOpen, false, "Invalidation must happen after the transaction commits");
  cacheInvalidations.push(id);
} } });
let currentRole = "student";
let currentIsAdmin = true;
let currentUserExists = true;
let session: { user: { id: string; role: string; isAdmin: boolean } } | null = { user: { id: "operator", role: "student", isAdmin: true } };
const institutions = new Map<string, Record<string, unknown>>();
let membership: Record<string, unknown> | null = null;
let failDirectory = true;
let fetches = 0;
let failWrite = false;
const university = { name: "Covenant University", country: "Nigeria", alpha_two_code: "NG", domains: ["covenantuniversity.edu.ng", "cu.edu.ng"], web_pages: ["https://www.covenantuniversity.edu.ng/"] };
const originalFetch = globalThis.fetch;
mock.module("next-auth", { namedExports: { getServerSession: async () => session } });
mock.module("@/auth", { namedExports: { authOptions: {} } });
const db = {
  user: { findUnique: async () => currentUserExists ? ({ role: currentRole, isAdmin: currentIsAdmin }) : null },
  institution: {
    findUnique: async ({ where }: { where: { id?: string; identityKey?: string } }) => where.id ? institutions.get(where.id) ?? null : [...institutions.values()].find(i => i.identityKey === where.identityKey) ?? null,
    create: async ({ data }: { data: Record<string, unknown> }) => { if ([...institutions.values()].some(i => i.identityKey === data.identityKey)) throw { code: "P2002" }; const row = { ...data, id: String(institutions.size + 1), isActive: true, elearningEnabled: false, roleDomains: [] }; institutions.set(row.id, row); return row; },
    update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => { if (failWrite) throw new Error("Database write failed"); const row = institutions.get(where.id)!; Object.assign(row, data); return row; },
  },
  institutionMembership: { findUnique: async () => membership },
  institutionRoleDomain: {
    upsert: async ({ create }: { create: { institutionId: string; role: string; customDomain: string } }) => { const row = institutions.get(create.institutionId)!; const domains = row.roleDomains as { role: string; customDomain: string }[]; row.roleDomains = [...domains.filter(d => d.role !== create.role), create]; },
    deleteMany: async ({ where }: { where: { institutionId: string; role: string } }) => { const row = institutions.get(where.institutionId)!; row.roleDomains = (row.roleDomains as { role: string }[]).filter(d => d.role !== where.role); },
  },
  $transaction: async (fn: (tx: unknown) => Promise<unknown>): Promise<unknown> => { transactionOpen = true; try { return await fn(db); } finally { transactionOpen = false; } },
};
mock.module("@/lib/database/prisma", { namedExports: { prisma: db } });
let admin: typeof import("@/services/institutions/admin");
let access: typeof import("@/services/institutions/access");
let directory: typeof import("@/services/institutions/directory");
before(async () => {
  admin = await import("@/services/institutions/admin"); access = await import("@/services/institutions/access"); directory = await import("@/services/institutions/directory");
  globalThis.fetch = async () => { fetches++; if (failDirectory) throw new DOMException("timed out", "TimeoutError"); return Response.json([university, { ...university, name: "Landmark University", domains: ["lmu.edu.ng"] }, { ...university, country: "Ghana", alpha_two_code: "GH" }]); };
});

it("allows student admins and requires the current database admin flag regardless of session role", async () => {
  assert.equal(await admin.requireInstitutionAdmin(), "operator");
  currentRole = "faculty";
  assert.equal(await admin.requireInstitutionAdmin(), "operator");
  currentIsAdmin = false;
  await assert.rejects(admin.requireInstitutionAdmin(), /Admin access required/);
  currentRole = "hod";
  await assert.rejects(admin.requireInstitutionAdmin(), /Admin access required/);
  currentIsAdmin = true; currentUserExists = false;
  await assert.rejects(admin.requireInstitutionAdmin(), /Admin access required/);
  currentUserExists = true;
  session = null; await assert.rejects(admin.requireInstitutionAdmin(), /Not signed/);
  currentRole = "student";
  session = { user: { id: "operator", role: "student", isAdmin: true } };
  assert.throws(() => admin.assertSameOrigin(new Request("https://akadverse.test/api/admin/institutions", { headers: { origin: "https://evil.test" } })));
  assert.throws(() => admin.assertSameOrigin(new Request("https://akadverse.test/api/admin/institutions")));
});
it("validates search, handles directory timeout/failure, searches full and partial Nigerian names, and caches public results", async () => {
  await assert.rejects(directory.searchDirectory("x"), /2–100/);
  await assert.rejects(directory.searchDirectory("Covenant"), /unavailable/);
  failDirectory = false;
  assert.equal((await directory.searchDirectory("Covenant University")).length, 1);
  const before = fetches;
  assert.equal((await directory.searchDirectory("University")).length, 2);
  assert.equal((await directory.searchDirectory("missing-name")).length, 0);
  assert.equal(fetches, before);
});
it("approves only validated directory data and rejects duplicate or tampered approvals", async () => {
  const key = "NG:covenant university";
  await assert.rejects(admin.approveInstitution("operator", { directoryKey: key, defaultDomain: "evil.test" }), /discovered/);
  await assert.rejects(admin.approveInstitution("operator", { directoryKey: "invented", defaultDomain: "evil.test" }));
  const outcomes = await Promise.allSettled([admin.approveInstitution("operator", { directoryKey: key, defaultDomain: "cu.edu.ng", elearningEnabled: true }), admin.approveInstitution("operator", { directoryKey: key, defaultDomain: "cu.edu.ng" })]);
  assert.equal(outcomes.filter(o => o.status === "fulfilled").length, 1);
  assert.equal(institutions.size, 1);
  assert.deepEqual(cacheInvalidations, ["1"], "Only the successful approval invalidates signup caches");
  assert.equal(institutions.get("1")?.elearningEnabled, false);
});
it("resolves overrides independently and immediately observes reset and suspension without stale auth caches", async () => {
  await admin.updateInstitution("1", { action: "domain", role: "student", customDomain: " STU.CU.EDU.NG " });
  assert.equal((await access.registrationInstitution("1", "student")).domain, "stu.cu.edu.ng");
  assert.equal((await access.registrationInstitution("1", "faculty")).domain, "cu.edu.ng");
  await admin.updateInstitution("1", { action: "domain", role: "student", customDomain: null });
  assert.equal((await access.registrationInstitution("1", "student")).domain, "cu.edu.ng");
  await admin.updateInstitution("1", { action: "status", isActive: false });
  await assert.rejects(access.registrationInstitution("1", "student"));
  await admin.updateInstitution("1", { action: "status", isActive: true });
  await assert.rejects(admin.updateInstitution("1", { action: "domain", role: "super_admin", customDomain: "evil.test" }));
  await assert.rejects(access.registrationInstitution(undefined, "student"));
});
it("rechecks actual role and revocation and requires E-Learning to be enabled", async () => {
  currentRole = "student";
  membership = { institutionId: "1", requestedRole: "student", isActive: true, emailVerifiedAt: new Date(), institution: institutions.get("1") };
  await assert.rejects(access.requireAcademicMembership("student", "student"));
  institutions.get("1")!.elearningEnabled = true;
  await access.requireAcademicMembership("student", "student");
  currentRole = "hod"; await assert.rejects(access.requireAcademicMembership("student", "student"), /permissions changed/);
  currentRole = "student"; membership.isActive = false; await assert.rejects(access.requireAcademicMembership("student", "student"));
  await assert.rejects(access.assertMembershipNotElsewhere("student", "another-tenant"));
  globalThis.fetch = originalFetch;
});

it("invalidates signup caches after every supported administrator update", async () => {
  const id = "cache-update-test";
  institutions.set(id, { id, name: "Original", defaultDomain: "example.test", isActive: true, roleDomains: [] });
  const updates = [
    { action: "details", name: "Renamed", defaultDomain: "new.example.test", website: null },
    { action: "status", isActive: false },
    { action: "status", isActive: true },
    { action: "domain", role: "student", customDomain: "students.example.test" },
    { action: "domain", role: "student", customDomain: "changed.example.test" },
    { action: "domain", role: "student", customDomain: null },
    { action: "domain", role: "faculty", customDomain: "staff.example.test" },
    { action: "domain", role: "faculty", customDomain: "" },
  ];
  try {
    for (const update of updates) {
      const previous = cacheInvalidations.length;
      await admin.updateInstitution(id, update);
      assert.deepEqual(cacheInvalidations.slice(previous), [id], JSON.stringify(update));
    }
    const previous = cacheInvalidations.length;
    await assert.rejects(admin.updateInstitution(id, { action: "details", name: "", defaultDomain: "example.test" }));
    await assert.rejects(admin.updateInstitution(id, { action: "status", isActive: "false" }));
    await assert.rejects(admin.updateInstitution("missing", { action: "status", isActive: false }));
    failWrite = true;
    await assert.rejects(admin.updateInstitution(id, { action: "status", isActive: false }), /Database write failed/);
    assert.equal(cacheInvalidations.length, previous, "Rejected or failed writes must not invalidate caches");
  } finally {
    failWrite = false;
    institutions.delete(id);
  }
});

it("enables institutions independently and observes feature revocation immediately", async () => {
  const first = institutions.get("1")!;
  const original = { ...first };
  const second = { ...first, id: "2", elearningEnabled: true };
  institutions.set("2", second);
  currentRole = "student";
  currentUserExists = true;
  try {
    first.elearningEnabled = true;
    for (const institution of [first, second]) {
      membership = { institutionId: institution.id, requestedRole: "student", isActive: true, emailVerifiedAt: new Date(), institution };
      assert.equal((await access.registrationInstitution(String(institution.id), "student")).academicAvailable, true);
      assert.equal((await access.requireAcademicMembership("student", "student")).institutionId, institution.id);
    }
    first.elearningEnabled = false;
    membership = { institutionId: "1", requestedRole: "student", isActive: true, emailVerifiedAt: new Date(), institution: first };
    assert.equal((await access.registrationInstitution("1", "student")).academicAvailable, false);
    await assert.rejects(access.requireAcademicMembership("student", "student"));
    assert.equal((await access.registrationInstitution("2", "student")).academicAvailable, true);
    membership = { ...membership, institutionId: "2", institution: second };
    await access.requireAcademicMembership("student", "student");
    first.elearningEnabled = true;
    membership = { ...membership, institutionId: "1", institution: first };
    await access.requireAcademicMembership("student", "student");
    assert.equal(institutions.size, 2, "Disabling a feature must not delete institution data");
  } finally {
    Object.assign(first, original);
    institutions.delete("2");
    membership = null;
  }
});
