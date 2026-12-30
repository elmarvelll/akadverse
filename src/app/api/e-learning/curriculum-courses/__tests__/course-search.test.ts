import "@tests/helpers/env";
import { before, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { ServiceError } from "@/lib/service-error";

const scope = { institutionId: "school-a", userId: "dapu-a", role: "dapu" };
let denied = false, profile = true, exists = true, broken = false;
const calls: { scope: unknown; id?: string; search?: string; department?: string; page?: number }[] = [];
mock.module("@/services/e-learning/shared/auth", { namedExports: {
  requireElearningRole: async (roles: string[]) => { assert.deepEqual(roles, ["dapu"]); if (denied) throw new ServiceError(403, "DAPU required."); return { user: { id: "dapu-a" } }; },
  requireDapuProfile: async () => { if (!profile) throw new ServiceError(403, "No DAPU profile."); },
} });
mock.module("@/services/e-learning/tenancy/context", { namedExports: {
  requireAcademicContext: async (roles: string[]) => { assert.deepEqual(roles, ["dapu"]); return scope; },
} });
mock.module("@/services/e-learning/courses/curriculum-management.service", { namedExports: {
  curriculumPage: (value: number) => Number.isFinite(value) ? Math.max(1, Math.min(100000, Math.trunc(value || 1))) : 1,
  getCurriculumVersion: async (actual: unknown, id: string) => { calls.push({ scope: actual, id }); if (!exists) throw new ServiceError(404, "Curriculum not found."); return { id }; },
  searchCurriculumCourses: async (actual: unknown, search: string, department: string, page: number) => { calls.push({ scope: actual, search, department, page }); if (broken) throw new Error("Private database failure"); return { rows: [{ id: "a-course", code: "CPE 405", title: "Computing", creditUnits: 3 }], total: 1 }; },
} });
let GET: typeof import("../route").GET;
before(async () => { GET = (await import("../route")).GET; });
beforeEach(() => { denied = false; profile = true; exists = true; broken = false; calls.length = 0; });
const request = (query: string) => new Request(`http://localhost/api/e-learning/curriculum-courses?${query}`);

test("searches through the authenticated institution, ignores a posted institution ID and prevents caching", async () => {
  const response = await GET(request("curriculumId=version-a&search=CPE+405&department=engineering&page=2&institutionId=school-b"));
  assert.equal(response.status, 200); assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(calls, [{ scope, id: "version-a" }, { scope, search: "CPE 405", department: "engineering", page: 2 }]);
  assert.equal((await response.json()).rows[0].code, "CPE 405");
});
test("requires DAPU authorization and a DAPU profile before any catalogue read", async () => {
  denied = true; assert.equal((await GET(request("curriculumId=a"))).status, 403); assert.equal(calls.length, 0);
  denied = false; profile = false; assert.equal((await GET(request("curriculumId=a"))).status, 403); assert.equal(calls.length, 0);
});
test("rejects missing or oversized search input before reading data", async () => {
  assert.equal((await GET(request("search=CPE"))).status, 400);
  assert.equal((await GET(request(`curriculumId=a&search=${"x".repeat(101)}`))).status, 400);
  assert.equal(calls.length, 0);
});
test("treats foreign or missing curricula as unavailable without searching their courses", async () => {
  exists = false;
  const response = await GET(request("curriculumId=other-school"));
  assert.equal(response.status, 404); assert.equal(calls.length, 1);
});
test("returns a safe retryable error rather than leaking an unexpected failure", async () => {
  broken = true; const log = mock.method(console, "error", () => {});
  try {
    const response = await GET(request("curriculumId=a"));
    assert.equal(response.status, 500); assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal((await response.json()).error, "Courses could not be loaded. Try searching again.");
  } finally { log.mock.restore(); }
});
