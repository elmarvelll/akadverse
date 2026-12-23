import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
let token: unknown = null;
mock.module("next-auth/jwt", { namedExports: { getToken: async () => token } });
let proxy: typeof import("@/proxy").proxy;
before(async () => { ({ proxy } = await import("@/proxy")); });
const request = (path: string) => new NextRequest(`https://example.test${path}`);
it("retains the full requested query in the login callback", async () => {
  token = null;
  const response = await proxy(request("/student/e-learning/my-learning/course-123?week=4"));
  const location = new URL(response.headers.get("location")!);
  assert.equal(location.pathname, "/login");
  assert.equal(location.searchParams.get("callbackUrl"), "/student/e-learning/my-learning/course-123?week=4");
});
it("does not grant a different academic workspace from its URL", async () => {
  token = { id: "synthetic-hod", role: "hod", isAdmin: false, firstName: "Synthetic" };
  const response = await proxy(request("/student/e-learning/my-learning/course-123"));
  assert.equal(new URL(response.headers.get("location")!).pathname, "/hod/e-learning");
  assert.equal((await proxy(request("/api/e-learning/student/results"))).status, 403);
});
it("keeps marketplace role pages restricted to students", async () => {
  token = { id: "synthetic-faculty", role: "faculty", isAdmin: false, firstName: "Synthetic" };
  assert.equal(new URL((await proxy(request("/marketplace/business/business-123"))).headers.get("location")!).pathname, "/faculty/dashboard");
  token = { id: "synthetic-student", role: "student", isAdmin: false, firstName: "Synthetic" };
  assert.equal((await proxy(request("/marketplace/business/business-123"))).headers.get("x-middleware-next"), "1");
});
it("keeps API authentication failures in JSON", async () => {
  token = null;
  const response = await proxy(request("/api/e-learning/documents/example/access"));
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Not authenticated." });
});

it("requires sign-in for missing or unsupported roles without redirect loops", async () => {
  for (const role of [undefined, null, "", "unknown", "super_admin", "admin", "dean", "vc", "constructor", "__proto__", {}, ["student"]]) {
    token = { id: "synthetic-legacy-session", role, isAdmin: false, firstName: "Synthetic" };
    for (const path of ["/", "/student/dashboard?tab=recent", "/marketplace/business/example"]) {
      const response = await proxy(request(path));
      const destination = new URL(response.headers.get("location")!);
      assert.equal(destination.pathname, "/login");
      assert.equal(destination.searchParams.get("callbackUrl"), path);
      assert.equal((await proxy(new NextRequest(destination))).headers.get("x-middleware-next"), "1");
    }
    const api = await proxy(request("/api/e-learning/documents/example/access"));
    assert.equal(api.status, 401);
    assert.equal(api.headers.get("location"), null);
  }
});
it("keeps each academic home even when an institution member is an administrator", async () => {
  for (const [role, home] of [["student", "/student/dashboard"], ["faculty", "/faculty/dashboard"], ["hod", "/hod/e-learning"], ["dapu", "/dapu/e-learning"]]) {
    for (const isAdmin of [false, true]) {
      token = { id: "synthetic-session", role, isAdmin, institutionId: "synthetic-institution", firstName: "Synthetic" };
      assert.equal(new URL((await proxy(request("/"))).headers.get("location")!).pathname, home);
    }
  }
});

it("allows every supported role with the admin flag into admin pages and APIs", async () => {
  for (const role of ["student", "faculty", "hod", "dapu"]) {
    token = { id: "flagged-admin", role, isAdmin: true, firstName: "Synthetic" };
    for (const path of ["/super-admin/dashboard", "/super-admin/marketplace", "/super-admin/e-learning", "/api/admin/institutions", "/api/marketplace/admin/businesses", "/api/e-learning/admin/ai-usage"]) {
      assert.equal((await proxy(request(path))).headers.get("x-middleware-next"), "1", `${role}: ${path}`);
    }
  }
});
it("requires the admin flag for administrator pages and APIs", async () => {
  for (const role of ["student", "faculty", "hod", "dapu"]) {
    token = { id: "not-admin", role, isAdmin: false, firstName: "Synthetic" };
    for (const path of ["/super-admin/dashboard", "/api/admin/institutions", "/api/marketplace/admin/businesses"]) {
      const response = await proxy(request(path));
      assert.equal(response.status, 403);
      assert.equal(response.headers.get("location"), null);
    }
  }
});
it("flagged academic accounts retain their own academic home and role restrictions", async () => {
  token = { id: "academic-admin", role: "hod", isAdmin: true, institutionId: "synthetic-institution", firstName: "Synthetic" };
  assert.equal(new URL((await proxy(request("/"))).headers.get("location")!).pathname, "/hod/e-learning");
  assert.equal(new URL((await proxy(request("/student/e-learning"))).headers.get("location")!).pathname, "/hod/e-learning");
});

it("sends a platform-only admin (no institution) to the admin area instead of any workspace", async () => {
  token = { id: "platform-admin", role: "student", isAdmin: true, institutionId: null, firstName: "Synthetic" };
  for (const path of ["/", "/student/dashboard", "/student/e-learning", "/student/productivity-layer", "/faculty/dashboard", "/marketplace/business/example"]) {
    assert.equal(new URL((await proxy(request(path))).headers.get("location")!).pathname, "/super-admin/dashboard", path);
  }
  for (const path of ["/super-admin/dashboard", "/super-admin/e-learning", "/api/admin/institutions", "/api/marketplace/notifications/stream"]) {
    assert.equal((await proxy(request(path))).headers.get("x-middleware-next"), "1", path);
  }
});

it("keeps a student admin who belongs to an institution in their student workspace", async () => {
  token = { id: "student-admin", role: "student", isAdmin: true, institutionId: "synthetic-institution", firstName: "Synthetic" };
  assert.equal(new URL((await proxy(request("/"))).headers.get("location")!).pathname, "/student/dashboard");
  assert.equal((await proxy(request("/student/dashboard"))).headers.get("x-middleware-next"), "1");
});

it("requires fresh sign-in for obsolete super-admin tokens even with the admin flag", async () => {
  token = { id: "legacy-admin", role: "super_admin", isAdmin: true };
  assert.equal(new URL((await proxy(request("/super-admin/dashboard"))).headers.get("location")!).pathname, "/login");
  assert.equal((await proxy(request("/api/admin/institutions"))).status, 401);
});
