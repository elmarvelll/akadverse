import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

let result: "allowed" | 401 | 403 = "allowed";
const redirects: string[] = [];
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
mock.module("next/navigation", { namedExports: { redirect: (to: string) => { redirects.push(to); throw new Error("NEXT_REDIRECT"); } } });
mock.module("next-auth/react", { namedExports: { signOut() {} } });
let ServiceError: typeof import("@/lib/service-error").ServiceError;
mock.module("@/services/e-learning/tenancy/school-admin", { namedExports: { requireSchoolAdmin: async () => {
  if (result === "allowed") return { userId: "ict", institutionId: "school-a" };
  throw new ServiceError(result, result === 401 ? "Not signed in." : "Institution admin access required.");
} } });
mock.module("@/services/institutions/school-admin/overview.service", { namedExports: { readOverview: async (admin: { institutionId: string }) => ({ institution: { name: `School of ${admin.institutionId}` } }) } });
mock.module("@/features/institution-admin/components/AdminArea", { defaultExport: ({ initial, page }: { initial: { institution: { name: string } }; page: string }) => <p>{page} for {initial.institution.name}</p> });
let Page: typeof import("@/features/institution-admin/views/PageView").default;
before(async () => {
  ({ ServiceError } = await import("@/lib/service-error"));
  ({ default: Page } = await import("@/features/institution-admin/views/PageView"));
});

it("shows the admin's own school only after the server check passes", async () => {
  result = "allowed";
  assert.match(renderToStaticMarkup(await Page({ page: "directory" })), /directory for School of school-a/);
  result = 403;
  const denied = renderToStaticMarkup(await Page({ page: "overview" }));
  assert.match(denied, /Institution admin access required/);
  assert.doesNotMatch(denied, /School of/);
  result = 401;
  await assert.rejects(Page({ page: "overview" }), /NEXT_REDIRECT/);
  assert.deepEqual(redirects, ["/login"]);
});
