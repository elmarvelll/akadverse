import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
let role = "student";
const router = { push() {}, replace() {} };
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean }) => {
  delete props.prefetch;
  return <a {...props}>{children}</a>;
} });
mock.module("next/navigation", { namedExports: { useRouter: () => router, usePathname: () => "/student/e-learning" } });
mock.module("next-auth/react", { namedExports: { signOut() {} } });
mock.module("@/context/AuthContext", { namedExports: { useAuth: () => ({ user: { id: "operator", firstName: "Test", role }, isAuthenticated: true, isLoading: false }) } });
let Header: typeof import("@/features/e-learning/shared/components/Header").default;
let Faculty: typeof import("@/features/workspace/faculty/views/PageView").default;
let Student: typeof import("@/features/workspace/student/views/PageView").default;
before(async () => {
  ({ default: Header } = await import("@/features/e-learning/shared/components/Header"));
  ({ default: Faculty } = await import("@/features/workspace/faculty/views/PageView"));
  ({ default: Student } = await import("@/features/workspace/student/views/PageView"));
});
// Super admins have their own area and no student or staff workspace, so the
// student app never links to /super-admin, whoever is signed in.
it("never shows an admin link in the academic shell", () => {
  for (const r of ["student", "faculty", "hod", "dapu"] as const) {
    const html = renderToStaticMarkup(<Header role={r} name="Test" />);
    assert.equal(html.includes("/super-admin"), false);
  }
});
it("never shows an admin workspace card in either general hub", () => {
  for (const r of ["student", "faculty", "super_admin"]) {
    role = r;
    for (const Component of [Student, Faculty]) {
      const html = renderToStaticMarkup(<Component />);
      assert.equal(/<h3[^>]*>Admin<\/h3>/.test(html), false);
      assert.equal(html.includes("/super-admin"), false);
    }
  }
});
