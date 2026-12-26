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
mock.module("@/lib/admin", { namedExports: { requireInstitutionAdmin: async () => {
  if (result === "allowed") return { session: { user: { id: "ict" } }, institutionId: null };
  throw new ServiceError(result, result === 401 ? "Not signed in." : "Institution admin access required.");
} } });
let Page: typeof import("@/features/institution-admin/views/PageView").default;
before(async () => {
  ({ ServiceError } = await import("@/lib/service-error"));
  ({ default: Page } = await import("@/features/institution-admin/views/PageView"));
});

it("shows the placeholder only after the server check passes", async () => {
  result = "allowed";
  assert.match(renderToStaticMarkup(await Page()), /setup checklist will appear here/);
  result = 403;
  const denied = renderToStaticMarkup(await Page());
  assert.match(denied, /Institution admin access required/);
  assert.doesNotMatch(denied, /setup checklist/);
  result = 401;
  await assert.rejects(Page(), /NEXT_REDIRECT/);
  assert.deepEqual(redirects, ["/login"]);
});
