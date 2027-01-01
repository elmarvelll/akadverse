import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { forbidden, unauthorized } from "@/lib/service-error";

let signedIn = true, role = "dapu";
const calls: unknown[][] = [];
const snapshot = { notifications: [], unreadCount: 0 };
mock.module("@/services/e-learning/tenancy/context", { namedExports: {
  requireAcademicContext: async (allowed: string[]) => {
    if (!signedIn) throw unauthorized();
    if (!allowed.includes(role)) throw forbidden("No access");
    return { userId: "authenticated-user", institutionId: "authenticated-school", role };
  },
} });
mock.module("@/services/institutions/academic-notifications", { namedExports: {
  dapuNotifications: async (...args: unknown[]) => { calls.push(["list", ...args]); return snapshot; },
  readDapuNotifications: async (...args: unknown[]) => { calls.push(["read", ...args]); },
  canReceiveDapuNotifications: async () => true,
} });
let routes: typeof import("../route");
let stream: typeof import("../stream/route");
before(async () => { routes = await import("../route"); stream = await import("../stream/route"); });

it("requires a signed-in DAPU and derives the recipient and institution on the server", async () => {
  signedIn = false;
  assert.equal((await routes.GET()).status, 401);
  signedIn = true; role = "institution_admin";
  assert.equal((await routes.GET()).status, 403);
  role = "dapu"; calls.length = 0;
  const response = await routes.GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(calls, [["list", "authenticated-user", "authenticated-school"]]);
});

it("rejects cross-origin mutations and ignores client-supplied ownership", async () => {
  const request = (body: unknown, origin = "https://test") => new Request("https://test/api/e-learning/notifications", { method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  assert.equal((await routes.POST(request({ id: "n" }, "https://other"))).status, 403);
  assert.equal((await routes.POST(request({ id: 4 }))).status, 400);
  assert.equal((await routes.POST(request(null))).status, 400);
  calls.length = 0;
  assert.equal((await routes.POST(request({ id: "n", userId: "victim", institutionId: "other" }))).status, 200);
  assert.deepEqual(calls[0], ["read", "authenticated-user", "authenticated-school", "n"]);
});

it("supports mark-all without accepting arbitrary recipient IDs", async () => {
  calls.length = 0;
  const response = await routes.POST(new Request("https://test/api/e-learning/notifications", { method: "POST", headers: { origin: "https://test", "Content-Type": "application/json" }, body: JSON.stringify({ all: true, userId: "other" }) }));
  assert.equal(response.status, 200);
  assert.deepEqual(calls[0], ["read", "authenticated-user", "authenticated-school", undefined]);
});

it("authenticates the stream and releases it when the connection closes", async () => {
  signedIn = false;
  assert.equal((await stream.GET(new Request("https://test/stream"))).status, 401);
  signedIn = true; role = "institution_admin";
  assert.equal((await stream.GET(new Request("https://test/stream"))).status, 403);
  role = "dapu";
  const response = await stream.GET(new Request("https://test/stream"));
  assert.equal(response.status, 200);
  const reader = response.body!.getReader();
  assert.match(new TextDecoder().decode((await reader.read()).value), /event: snapshot/);
  await reader.cancel();
});
