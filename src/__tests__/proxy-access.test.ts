import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
let token: unknown = null;
let delegation: {institutionId:string;capabilities:string[]}|null=null;
mock.module("@/services/institutions/dapu-delegations",{namedExports:{delegatedDapuAccess:async()=>delegation}});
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
  token = { id: "synthetic-hod", role: "hod", firstName: "Synthetic" };
  const response = await proxy(request("/student/e-learning/my-learning/course-123"));
  assert.equal(new URL(response.headers.get("location")!).pathname, "/hod/e-learning");
  assert.equal((await proxy(request("/api/e-learning/student/results"))).status, 403);
});
it("keeps marketplace role pages restricted to students", async () => {
  token = { id: "synthetic-faculty", role: "faculty", firstName: "Synthetic" };
  assert.equal(new URL((await proxy(request("/marketplace/business/business-123"))).headers.get("location")!).pathname, "/faculty/dashboard");
  token = { id: "synthetic-student", role: "student", firstName: "Synthetic" };
  assert.equal((await proxy(request("/marketplace/business/business-123"))).headers.get("x-middleware-next"), "1");
});
it("keeps API authentication failures in JSON", async () => {
  token = null;
  const response = await proxy(request("/api/e-learning/documents/example/access"));
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Not authenticated." });
});

it("lets a signed local upload through without a session, but not a local download", async () => {
  token = null;
  const upload = "/api/storage/local/upload/institution-requests/req-1/letter-x.pdf?exp=1&sig=x";
  assert.equal((await proxy(new NextRequest(`https://example.test${upload}`, { method: "PUT" }))).headers.get("x-middleware-next"), "1");
  assert.equal((await proxy(request(upload))).status, 401);
  assert.equal((await proxy(request("/api/storage/local/download/institution-requests/req-1/letter-x.pdf?exp=1&sig=x"))).status, 401);
});
const NOW = () => Date.now();
const superAdmin = (extra = {}) => ({ id: "super-admin", role: "super_admin", authAt: NOW() - 60_000, institutionId: null, firstName: "Synthetic", ...extra });
const institutionAdmin = (extra = {}) => ({ id: "ict-admin", role: "institution_admin", authAt: NOW() - 60_000, institutionId: null, firstName: "Synthetic", ...extra });
const ADMIN_PATHS = ["/super-admin/dashboard", "/super-admin/marketplace", "/super-admin/e-learning", "/api/admin/institutions", "/api/marketplace/admin/businesses", "/api/e-learning/admin/ai-usage", "/api/marketplace/admin/notifications", "/api/marketplace/admin/notifications/stream", "/api/marketplace/admin/notifications/abc/read"];
const WORKSPACE_PAGES = ["/student/dashboard", "/student/e-learning", "/student/productivity-layer", "/faculty/dashboard", "/hod/e-learning", "/dapu/e-learning", "/marketplace/business/example"];

it("requires sign-in for missing or unsupported roles without redirect loops", async () => {
  for (const role of [undefined, null, "", "unknown", "admin", "dean", "vc", "constructor", "__proto__", {}, ["student"]]) {
    token = { id: "synthetic-legacy-session", role, firstName: "Synthetic" };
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
it("sends every role to its own home from /", async () => {
  for (const [current, home] of [[{ role: "student" }, "/student/dashboard"], [{ role: "faculty" }, "/faculty/dashboard"], [{ role: "hod" }, "/hod/e-learning"], [{ role: "dapu" }, "/dapu/e-learning"], [superAdmin(), "/super-admin/dashboard"], [institutionAdmin(), "/institution-admin"]] as const) {
    token = Object.assign({ id: "synthetic-session", institutionId: "synthetic-institution", firstName: "Synthetic" }, current);
    assert.equal(new URL((await proxy(request("/"))).headers.get("location")!).pathname, home);
  }
});

it("lets a super admin into admin pages and APIs, and nowhere in the student or staff workspaces", async () => {
  token = superAdmin();
  for (const path of ADMIN_PATHS) assert.equal((await proxy(request(path))).headers.get("x-middleware-next"), "1", path);
  for (const path of WORKSPACE_PAGES) assert.equal(new URL((await proxy(request(path))).headers.get("location")!).pathname, "/super-admin/dashboard", path);
  assert.equal(new URL((await proxy(request("/institution-admin"))).headers.get("location")!).pathname, "/super-admin/dashboard");
  assert.equal((await proxy(request("/api/institution-admin/checklist"))).status, 403);
  // The student notification routes stay students only; the admin bell has its own.
  for (const path of ["/api/marketplace/notifications", "/api/marketplace/notifications/stream", "/api/marketplace/notifications/abc/read"]) assert.equal((await proxy(request(path))).status, 403, path);
});
it("keeps every other role out of the super admin area", async () => {
  for (const current of [{ role: "student" }, { role: "faculty" }, { role: "hod" }, { role: "dapu" }, institutionAdmin()]) {
    token = { id: "not-super-admin", firstName: "Synthetic", ...current };
    for (const path of ["/super-admin/dashboard", "/api/admin/institutions", "/api/marketplace/admin/businesses", "/api/e-learning/admin/ai-usage"]) {
      const response = await proxy(request(path));
      assert.equal(response.status, 403, path);
      assert.equal(response.headers.get("location"), null);
    }
  }
});
it("lets an institution admin into their own area only", async () => {
  token = institutionAdmin();
  assert.equal((await proxy(request("/institution-admin"))).headers.get("x-middleware-next"), "1");
  assert.equal((await proxy(request("/api/institution-admin/checklist"))).headers.get("x-middleware-next"), "1");
  for (const path of WORKSPACE_PAGES) assert.equal(new URL((await proxy(request(path))).headers.get("location")!).pathname, "/institution-admin", path);
  for (const role of ["student", "faculty", "hod", "dapu"]) {
    token = { id: "member", role, firstName: "Synthetic" };
    assert.notEqual(new URL((await proxy(request("/institution-admin"))).headers.get("location")!).pathname, "/institution-admin");
    assert.equal((await proxy(request("/api/institution-admin/checklist"))).status, 403);
  }
});
it("keeps students and staff in their own workspace and role", async () => {
  token = { id: "hod", role: "hod", institutionId: "synthetic-institution", firstName: "Synthetic" };
  assert.equal(new URL((await proxy(request("/student/e-learning"))).headers.get("location")!).pathname, "/hod/e-learning");
  token = { id: "student", role: "student", institutionId: "synthetic-institution", firstName: "Synthetic" };
  assert.equal((await proxy(request("/student/dashboard"))).headers.get("x-middleware-next"), "1");
});

it("makes admins sign in again after 12 hours, or when their session predates this release", async () => {
  for (const make of [superAdmin, institutionAdmin]) {
    for (const stale of [make({ authAt: NOW() - 12 * 60 * 60 * 1000 - 1000 }), make({ authAt: undefined }), make({ authAt: "yesterday" }), make({ authAt: NOW() + 60 * 60 * 1000 })]) {
      token = stale;
      assert.equal(new URL((await proxy(request("/super-admin/dashboard"))).headers.get("location")!).pathname, "/login");
      assert.equal((await proxy(request("/api/admin/institutions"))).status, 401);
    }
    token = make({ authAt: NOW() - 11 * 60 * 60 * 1000 });
    assert.notEqual(new URL((await proxy(request("/"))).headers.get("location")!).pathname, "/login");
  }
});

it("requires fresh sign-in for super-admin tokens from before 19 Dec 2026, even with the old admin flag", async () => {
  token = { id: "legacy-admin", role: "super_admin", isAdmin: true };
  assert.equal(new URL((await proxy(request("/super-admin/dashboard"))).headers.get("location")!).pathname, "/login");
  assert.equal((await proxy(request("/api/admin/institutions"))).status, 401);
});

it("rechecks delegated DAPU permissions, overwrites untrusted context headers and clears workspace selection on return",async()=>{
 token={id:"staff",role:"faculty"};delegation={institutionId:"school",capabilities:["VIEW"]};
 const get=new NextRequest("https://example.test/dapu/e-learning/timetables",{headers:{"x-akadverse-request-path":"/spoofed","x-akadverse-request-method":"GET"}});
 const response=await proxy(get);assert.equal(response.headers.get("x-middleware-next"),"1");assert.equal(response.headers.get("x-middleware-request-x-akadverse-request-path"),"/dapu/e-learning/timetables");assert.match(response.headers.get("set-cookie")??"",/akadverse-dapu-workspace=1/);
 assert.equal((await proxy(new NextRequest("https://example.test/api/e-learning/dapu/imports",{method:"POST"}))).status,403);
 assert.equal((await proxy(request("/api/e-learning/dapu/teams"))).status,403);
 delegation.capabilities.push("EDIT_OPERATIONS");const mutation=await proxy(new NextRequest("https://example.test/api/e-learning/dapu/imports",{method:"POST",headers:{"x-akadverse-request-method":"GET"}}));assert.equal(mutation.headers.get("x-middleware-request-x-akadverse-request-method"),"POST");
 const returned=await proxy(new NextRequest("https://example.test/faculty/e-learning",{headers:{cookie:"akadverse-dapu-workspace=1"}}));assert.match(returned.headers.get("set-cookie")??"",/akadverse-dapu-workspace=;/);
 delegation=null;assert.equal((await proxy(request("/api/e-learning/dapu/imports"))).status,403);
});
