import { it } from "node:test";
import assert from "node:assert/strict";
import { getRedirectUrl, unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import { dashboardForRole, academicRoleForPath } from "@/config/dashboard.config";
import { LEGACY_REDIRECTS } from "@/config/legacy-routes.config";

it("sends each role to its own home, admins to their own areas", () => {
  assert.equal(dashboardForRole("student"), "/student/dashboard");
  assert.equal(dashboardForRole("faculty"), "/faculty/dashboard");
  assert.equal(dashboardForRole("hod"), "/hod/e-learning");
  assert.equal(dashboardForRole("dapu"), "/dapu/e-learning");
  assert.equal(dashboardForRole("super_admin"), "/super-admin/dashboard");
  assert.equal(dashboardForRole("institution_admin"), "/institution-admin");
});
it("recognizes canonical and legacy role paths with segment boundaries", () => {
  assert.equal(academicRoleForPath("/student/e-learning/classroom/123"), "student");
  assert.equal(academicRoleForPath("/hod/e-learning"), "hod");
  assert.equal(academicRoleForPath("/api/e-learning/dapu/curriculum"), "dapu");
  assert.equal(academicRoleForPath("/student/e-learning-other"), undefined);
});
it("redirects legacy bookmarks while preserving identifiers and query parameters", async () => {
  for (const [old, expected] of [
    ["/e-learning/student/dashboard", "/student/e-learning"],
    ["/e-learning/faculty/classroom/session-123?week=4", "/faculty/e-learning/classroom/session-123?week=4"],
    ["/studashboard/marketplace/business/business-123/orders?status=pending", "/marketplace/business/business-123/orders?status=pending"],
    ["/studashboard/admin", "/super-admin/dashboard"],
    ["/admin?tab=overview", "/super-admin/dashboard?tab=overview"],
    ["/admin/overview", "/super-admin/dashboard"],
    ["/admin/marketplace/businesses/business-123?tab=orders", "/super-admin/marketplace/businesses/business-123?tab=orders"],
    ["/studashboard", "/student/dashboard"],
  ]) {
    const response = await unstable_getResponseFromNextConfig({ url: `https://example.test${old}`, nextConfig: { async redirects() { return LEGACY_REDIRECTS; } } });
    assert.equal(response.status, 307);
    assert.equal(getRedirectUrl(response), `https://example.test${expected}`);
  }
});
it("does not redirect canonical URLs or externally consumed API endpoints", async () => {
  for (const current of ["/student/e-learning", "/faculty/dashboard", "/api/auth/callback/google", "/api/webhooks/paystack", "/api/cron/ai-ingest"]) {
    const response = await unstable_getResponseFromNextConfig({ url: `https://example.test${current}`, nextConfig: { async redirects() { return LEGACY_REDIRECTS; } } });
    assert.equal(response.headers.get("location"), null);
  }
});

it("does not give missing, removed or malformed roles a student fallback", () => {
  for (const role of [undefined, null, "", "unknown", "admin", "dean", "vc", "constructor", "__proto__", {}, ["student"]]) {
    assert.equal(dashboardForRole(role), undefined);
  }
});
