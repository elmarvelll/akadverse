import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getStudentNav, getDashboardHref } from "@/features/e-learning/shared/components/nav-config";
let pathname = "/student/e-learning";
mock.module("next/navigation", { namedExports: { usePathname: () => pathname, notFound: () => { throw new Error("NOT_FOUND"); } } });
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
let Sidebar: typeof import("@/features/e-learning/shared/components/Sidebar").default;
before(async () => { ({ default: Sidebar } = await import("@/features/e-learning/shared/components/Sidebar")); });
it("shares the student dashboard destination while preserving other role destinations", () => {
  assert.equal(getStudentNav().find(s => s.label === "Dashboard")?.href, "/student/e-learning");
  assert.equal(getDashboardHref("faculty"), "/faculty/dashboard"); assert.equal(getDashboardHref("hod"), "/hod/e-learning");
});
it("marks Dashboard active only at the exact dashboard route in full and rail navigation", () => {
  for (const collapsed of [false, true]) for (const route of ["/student/e-learning", "/student/e-learning/nested", "/student/e-learning/dashboard-other", "/student/e-learning/study-zone/course"]) {
    pathname = route;
    const html = renderToStaticMarkup(<Sidebar role="student" isLevelAdviser={false} collapsed={collapsed} />);
    const dashboard = html.match(/<a\b[^>]*href="\/student\/e-learning"[^>]*>/)?.[0];
    assert.ok(dashboard); assert.equal(dashboard.includes('aria-current="page"'), route === "/student/e-learning");
    assert.ok(html.includes('href="/student/e-learning/study-zone"'));
  }
});
it("keeps developer-removed faculty pages absent", () => {
  assert.equal(existsSync("src/app/facultydashboard/main-menu/page.tsx"), false);
  assert.equal(existsSync("src/app/facultydashboard/ai-studio/page.tsx"), false);
});
it("retires direct Main Menu and AI Studio pages for every account", async () => {
  for (const page of [import("@/features/workspace/student/main-menu/views/PageView"), import("@/features/workspace/student/ai-studio/views/PageView"), import("@/features/admin/ai-studio/views/PageView")]) {
    assert.throws((await page).default, /NOT_FOUND/);
  }
});


it("hides student results and CGPA navigation while exposing the portal return link in full and rail modes", () => {
  const tree = JSON.stringify(getStudentNav());
  assert.doesNotMatch(tree, /academic-records|CGPA|Results/);
  for (const collapsed of [true, false]) {
    const html = renderToStaticMarkup(<Sidebar role="student" isLevelAdviser={false} collapsed={collapsed} />);
    assert.match(html, /href="\/student\/dashboard"/);
    assert.match(html, /Back to Home/);
  }
});

it("exposes My Courses while keeping learning as a separate destination", () => {
  const nav = getStudentNav();
  assert.equal(nav.find(item=>item.label==="My Courses")?.href,"/student/e-learning/my-courses");
  assert.equal(nav.find(item=>item.label==="My Learning")?.href,"/student/e-learning/my-learning");
  assert.equal(nav.some(item=>item.label==="Applications"),false);
});
