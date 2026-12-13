import "../helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

mock.module("next/navigation", { namedExports: { usePathname: () => "/studashboard/admin/e-learning", useRouter: () => ({ push: () => {} }) } });
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
mock.module("@/app/studashboard/admin/_components/AdminNotificationBell", { defaultExport: () => null });
let Sidebar: typeof import("@/app/studashboard/admin/_components/AdminDomainSidebar").default;
let Overview: typeof import("@/app/studashboard/admin/page").default;
before(async () => {
  Sidebar = (await import("@/app/studashboard/admin/_components/AdminDomainSidebar")).default;
  Overview = (await import("@/app/studashboard/admin/page")).default;
});
it("shows E-Learning in the admin sidebar without Soon while preserving unfinished domain labels", () => {
  const html = renderToStaticMarkup(<Sidebar />);
  const entry = html.match(/<a\b[^>]*href="\/studashboard\/admin\/e-learning"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(entry); assert.match(entry, /E-Learning/); assert.doesNotMatch(entry, /Soon/);
  const pending = html.match(/<a\b[^>]*href="\/studashboard\/admin\/opportunity-hub"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(pending); assert.match(pending, /Soon/);
});
it("shows the E-Learning overview card without Coming soon while preserving unfinished domain labels", () => {
  const html = renderToStaticMarkup(<Overview />);
  const entry = html.match(/<h3\b[^>]*>E-Learning<\/h3>([\s\S]*?)<\/div>/)?.[0];
  assert.ok(entry); assert.doesNotMatch(entry, /Coming soon/);
  const pending = html.match(/<h3\b[^>]*>Opportunity Hub<\/h3>([\s\S]*?)<\/div>/)?.[0];
  assert.ok(pending); assert.match(pending, /Coming soon/);
});
