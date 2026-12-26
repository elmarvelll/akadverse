import "../helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";

type Entry = { value: unknown; tags: string[] };
const entries = new Map<string, Entry>();
let listReads = 0, configReads = 0, academicReads = 0;
let owned = true;
const institutions = new Map<string, { id: string; name: string; defaultDomain: string; isApproved: boolean; isActive: boolean; elearningEnabled: boolean; roleDomains: { role: string; customDomain: string }[] }>();
mock.module("next/cache", { namedExports: {
  unstable_cache: (fn: (...args: unknown[]) => Promise<unknown>, parts: string[], options: { tags: string[]; revalidate: false }) => async (...args: unknown[]) => {
    assert.equal(options.revalidate, false);
    const key = JSON.stringify([parts, args]);
    if (entries.has(key)) return entries.get(key)!.value;
    const value = await fn(...args); entries.set(key, { value, tags: options.tags }); return value;
  },
  revalidateTag: (tag: string, profile: { expire: number }) => {
    assert.deepEqual(profile, { expire: 0 });
    for (const [key, value] of entries) if (value.tags.includes(tag)) entries.delete(key);
  },
} });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { institution: {
  findMany: async ({ skip }: { skip: number }) => { listReads++; return Array.from({ length: 53 }, (_, i) => ({ id: String(i), name: "University", country: "Nigeria" })).slice(skip, skip + 51); },
  findUnique: async ({ where }: { where: { id: string } }) => { configReads++; return institutions.get(where.id) ?? null; },
} } } });
mock.module("@/lib/database/elearning", { namedExports: { elearningDb: {
  college: { findMany: async () => { academicReads++; return [{ id: "college", code: "CoE", name: "College", institutionId: owned ? "a" : null }]; } },
  department: { findMany: async () => { academicReads++; return [{ id: "department", collegeId: "college", code: "EIENG", name: "Department", institutionId: owned ? "a" : null }]; } },
  programme: { findMany: async () => { academicReads++; return [{ id: "programme", departmentId: "department", code: "EEE", name: "Programme", institutionId: owned ? "a" : null }]; } },
} } });
let cache: typeof import("@/lib/cache/institutions/server");
let invalidate: typeof import("@/lib/cache/institutions/invalidation.server").invalidateInstitutionSignupCache;
before(async () => {
  cache = await import("@/lib/cache/institutions/server");
  ({ invalidateInstitutionSignupCache: invalidate } = await import("@/lib/cache/institutions/invalidation.server"));
});
beforeEach(() => {
  entries.clear(); institutions.clear(); listReads = 0; configReads = 0; academicReads = 0; owned = true;
  for (const id of ["a", "b"]) institutions.set(id, { id, name: `University ${id}`, defaultDomain: "university.example.test", isApproved: true, isActive: true, elearningEnabled: true, roleDomains: [{ role: "student", customDomain: "students.example.test" }, { role: "faculty", customDomain: "staff.example.test" }] });
});
it("keys list pages separately and avoids repeat database reads", async () => {
  assert.equal((await cache.getCachedInstitutionListPage(1)).institutions.length, 50);
  await cache.getCachedInstitutionListPage(1); await cache.getCachedInstitutionListPage(2);
  assert.equal(listReads, 2);
  assert.throws(() => cache.getCachedInstitutionListPage(0)); assert.equal(listReads, 2);
});
it("caches each institution with all its role domains and does not cache failures", async () => {
  const first = await cache.getCachedInstitutionConfiguration("a");
  assert.deepEqual(first.roleDomains, { student: "students.example.test", faculty: "staff.example.test" });
  assert.equal("isAdmin" in first, false);
  await cache.getCachedInstitutionConfiguration("a"); await cache.getCachedInstitutionConfiguration("b"); assert.equal(configReads, 2);
  await assert.rejects(cache.getCachedInstitutionConfiguration("missing")); await assert.rejects(cache.getCachedInstitutionConfiguration("missing")); assert.equal(configReads, 4);
});
it("expires all list pages and only the selected institution's configuration", async () => {
  await cache.getCachedInstitutionListPage(1); await cache.getCachedInstitutionListPage(2);
  await cache.getCachedInstitutionConfiguration("a"); await cache.getCachedInstitutionConfiguration("b");
  institutions.get("a")!.defaultDomain = "changed.example.test";
  invalidate("a");
  assert.equal((await cache.getCachedInstitutionConfiguration("a")).defaultDomain, "changed.example.test");
  await cache.getCachedInstitutionConfiguration("b"); assert.equal(configReads, 3);
  await cache.getCachedInstitutionListPage(1); await cache.getCachedInstitutionListPage(2); assert.equal(listReads, 4);
});
it("broad invalidation clears all tagged signup entries", async () => {
  await cache.getCachedInstitutionConfiguration("a"); await cache.getCachedInstitutionConfiguration("b");
  invalidate(); await cache.getCachedInstitutionConfiguration("a"); await cache.getCachedInstitutionConfiguration("b"); assert.equal(configReads, 4);
});
it("caches owned academic data but observes current permission and domain changes", async () => {
  assert.equal((await cache.getCachedStudentSignupOptions("a")).cacheable, true);
  await cache.getCachedStudentSignupOptions("a"); assert.equal(academicReads, 3); assert.equal(configReads, 2);
  institutions.get("a")!.roleDomains = [];
  assert.equal((await cache.getCachedStudentSignupOptions("a")).studentDomain, "university.example.test");
  institutions.get("a")!.elearningEnabled = false;
  assert.equal((await cache.getCachedStudentSignupOptions("a")).academicAvailable, false);
  institutions.get("a")!.isActive = false; await assert.rejects(cache.getCachedStudentSignupOptions("a")); assert.equal(academicReads, 3);
});
it("preserves unowned choices without caching them as institution-owned data", async () => {
  owned = false;
  for (let n = 0; n < 2; n++) { const result = await cache.getCachedAcademicSignupOptions("a"); assert.equal(result.cacheable, false); assert.equal(result.colleges.length, 1); }
  assert.equal(academicReads, 6);
  assert.equal((await cache.getCachedAcademicSignupOptions("b")).cacheable, false);
});
it("expires academic choices for the changed institution and clears all choices on recovery", async () => {
  await cache.getCachedAcademicSignupOptions("a");
  await cache.getCachedAcademicSignupOptions("a");
  assert.equal(academicReads, 3);
  invalidate("b");
  await cache.getCachedAcademicSignupOptions("a");
  assert.equal(academicReads, 3, "Another institution's update must preserve these choices");
  invalidate("a");
  await cache.getCachedAcademicSignupOptions("a");
  assert.equal(academicReads, 6, "An institution update must reload its academic choices");
  invalidate();
  await cache.getCachedAcademicSignupOptions("a");
  assert.equal(academicReads, 9, "Broad recovery must also expire academic choices");
});
