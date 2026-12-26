import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
let query = "";
let choices: string[] = [];
mock.module("next/navigation", { namedExports: { useSearchParams: () => new URLSearchParams(query), useRouter: () => ({ push() {}, refresh() {} }) } });
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
mock.module("next-auth/react", { namedExports: { signIn: async () => ({ ok: true }) } });
mock.module("@/features/auth/shared/hooks/use-sign-in-providers", { namedExports: { useSignInProviders: () => ({ google: true, microsoft: true, loading: false, failed: false }), MICROSOFT_PROVIDER_ID: "azure-ad", providerNotSetUp: () => "Unavailable" } });
mock.module("@/features/auth/shared/components/ui", { namedExports: { Alert: ({ children }: { children: React.ReactNode }) => <p>{children}</p>, ContinueWith: ({ microsoft, google }: { microsoft: boolean; google: boolean }) => <div>{google && <button>Google</button>}{microsoft && <button>Microsoft</button>}</div> } });
mock.module("@/features/auth/shared/components/icons", { namedExports: { UserIcon: () => null } });
mock.module("@/features/auth/signup/StudentSignup", { namedExports: { StudentSignup: () => null } });
mock.module("@/features/auth/signup/StaffSignup", { namedExports: { StaffSignup: () => null } });
mock.module("@/features/auth/signup/SignupFormStage", { namedExports: { SignupFormStage: ({ children }: { children: React.ReactNode }) => <div>{children}</div> } });
mock.module("@/features/auth/signup/SignupFormLoading", { namedExports: { SignupFormLoading: () => null } });
mock.module("@/features/auth/shared/components/AuthShell", { namedExports: { AuthHeading: ({ title }: { title: string }) => <h1>{title}</h1> } });
mock.module("@/features/auth/signup/InstitutionPicker", { defaultExport: () => <div>Choose institution</div> });
mock.module("@/components/auth-select", { namedExports: { AuthSelect: ({ id, options }: { id: string; options: { value: string; label: string }[] }) => {
  if (id === "su-role") choices = options.map(option => option.value);
  return <select id={id} defaultValue="student">{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>;
} } });
let Page: typeof import("@/features/auth/signup/views/PageView").default;
before(async () => { ({ default: Page } = await import("@/features/auth/signup/views/PageView")); });
it("offers student, lecturer and DAPU (no HOD: DAPU appoints HODs) for both OAuth signup providers", () => {
  for (const value of ["", "google=identity-token", "microsoft=identity-token"]) {
    query = value; choices = [];
    const html = renderToStaticMarkup(<Page />);
    assert.ok(html.includes('id="su-role"'));
    assert.deepEqual(choices, ["student", "faculty", "dapu"]);
  }
});

it("shows both configured providers before signup and hides them after receiving an identity", () => {
  query = ""; const initial = renderToStaticMarkup(<Page />);
  assert.match(initial, /<button>Google<\/button>/); assert.match(initial, /<button>Microsoft<\/button>/);
  for (const provider of ["google", "microsoft"]) {
    query = `${provider}=identity-token`; const html = renderToStaticMarkup(<Page />);
    assert.doesNotMatch(html, /<button>(Google|Microsoft)<\/button>/);
  }
});
it("rejects ambiguous or empty OAuth signup links", () => {
  for (const value of ["google=a&microsoft=b", "microsoft=", "google="]) {
    query = value; assert.match(renderToStaticMarkup(<Page />), /Use one valid sign-in provider link/);
  }
});
