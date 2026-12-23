import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
let isAdmin = false;
const router = { push() {}, replace() {} };
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean }) => {
  delete props.prefetch;
  return <a {...props}>{children}</a>;
} });
mock.module("next/navigation", { namedExports: { useRouter: () => router } });
mock.module("next-auth/react", { namedExports: { signOut() {} } });
mock.module("@/context/AuthContext", { namedExports: { useAuth: () => ({ user: { id: "operator", firstName: "Test", role: "faculty", isAdmin }, isAuthenticated: true, isLoading: false }) } });
let Header: typeof import("@/features/e-learning/shared/components/Header").default;
let Faculty: typeof import("@/features/workspace/faculty/views/PageView").default;
let Student: typeof import("@/features/workspace/student/views/PageView").default;
before(async () => {
  ({ default: Header } = await import("@/features/e-learning/shared/components/Header"));
  ({ default: Faculty } = await import("@/features/workspace/faculty/views/PageView"));
  ({ default: Student } = await import("@/features/workspace/student/views/PageView"));
});
it("shows the admin link to flagged students, faculty, HOD and DAPU in the academic shell", () => {
  for (const role of ["student", "faculty", "hod", "dapu"] as const) {
    for (const allowed of [false, true]) {
      const html = renderToStaticMarkup(<Header role={role} name="Test" isAdmin={allowed} />);
      assert.equal(html.includes('href="/super-admin/dashboard"'), allowed);
    }
  }
});
it("shows admin workspace cards only when flagged in both general hubs", () => {
  for (const allowed of [false, true]) {
    isAdmin = allowed;
    for (const Component of [Student, Faculty]) {
      const html = renderToStaticMarkup(<Component />);
      assert.equal(/<h3[^>]*>Admin<\/h3>/.test(html), allowed);
    }
  }
});
