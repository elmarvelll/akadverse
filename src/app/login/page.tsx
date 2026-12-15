// src/app/login/page.tsx
//
// The "sign in" page, reachable at /login. Layout/visuals come from components/auth (AuthShell + primitives).
// Functional wiring:
//   - Email + password calls NextAuth's `signIn("credentials", ...)`, which runs the `authorize` function in
//     src/lib/auth.ts. It is a normal email field: the person types their WHOLE email. There is no role or domain
//     selector here — that scheme exists only on the sign-up page. The account's role in the database applies.
//   - "Continue with Microsoft / Google" use NextAuth's OAuth providers; each button only shows when that provider is
//     configured (in development they always show — see use-sign-in-providers.ts).
//   - Honors ?callbackUrl=... appended by src/proxy.ts when it redirects an unauthenticated visitor here, and is also
//     where src/lib/auth.ts's `pages.signIn` points.

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { PasswordInput } from "../components/auth/password-input";
import { AuthHeading, AuthShell } from "../components/auth/AuthShell";
import { Alert, Button, ContinueWith, Field, TextInput } from "../components/auth/ui";
import { ArrowRightIcon, FlaskIcon, MailIcon } from "../components/auth/icons";
import { authErrorMessage } from "@/lib/auth-error-message";
import { MICROSOFT_PROVIDER_ID, providerNotSetUp, useSignInProviders } from "@/hooks/use-sign-in-providers";

// `useSearchParams()` opts a page out of static prerendering unless it's wrapped in <Suspense>.
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Falling back to "/" lets src/proxy.ts's role-based dispatch decide where a fresh sign-in should land.
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState("");
  const [oauthPending, setOauthPending] = useState<"google" | "microsoft" | null>(null);
  const [devLoading, setDevLoading] = useState(false);
  const providers = useSignInProviders();
  const displayedError = error || authErrorMessage(searchParams.get("error"));
  const busy = status === "loading" || oauthPending !== null || devLoading;

  // `redirect: false` means NextAuth returns a result object instead of redirecting, so we can show our own error.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    const res = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    if (res?.error) {
      // `authorize()` returned null (no matching user, wrong password, or an OAuth-only account with no password).
      setError("That email and password don't match.");
      setStatus("idle");
      return;
    }
    router.push(callbackUrl);
  };

  const handleOAuth = async (which: "google" | "microsoft") => {
    if (oauthPending) return;
    if (!providers[which]) return setError(providerNotSetUp(which));
    setOauthPending(which);
    setError("");
    try {
      await signIn(which === "google" ? "google" : MICROSOFT_PROVIDER_ID, { callbackUrl });
    } catch {
      setError(`${which === "google" ? "Google" : "Microsoft"} sign-in could not start. Check your connection and try again.`);
    } finally {
      setOauthPending(null);
    }
  };

  const handleDevelopmentLogin = async () => {
    if (busy) return;
    setDevLoading(true);
    setError("");
    try {
      const result = await signIn("dev-student", { redirect: false, callbackUrl: "/studashboard" });
      if (!result?.ok || result.error) {
        setError(authErrorMessage(result?.error || "Default"));
        return;
      }
      router.push("/studashboard");
      router.refresh();
    } catch {
      setError("Development sign-in could not be completed. Check your local server and try again.");
    } finally {
      setDevLoading(false);
    }
  };

  return (
    <AuthShell>
      <AuthHeading title="Welcome to Akadverse" subtitle="Sign in to continue to your academic workspace." />

      <div className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email" htmlFor="login-email">
            <TextInput
              id="login-email"
              icon={<MailIcon />}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <div className="min-w-0">
            <div className="mb-1.5 flex items-baseline justify-between">
              <label htmlFor="login-password" className="akv-label !mb-0">
                Password
              </label>
              <Link href="/forgot-password" className="akv-link akv-link-muted text-[13px]">
                Forgot password?
              </Link>
            </div>
            <PasswordInput id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          </div>

          {displayedError && <Alert>{displayedError}</Alert>}

          <Button type="submit" disabled={busy} loading={status === "loading"} loadingText="Signing in…" className="!mt-6">
            Sign in
            <ArrowRightIcon size={18} />
          </Button>
        </form>

        <ContinueWith google={providers.showGoogle} microsoft={providers.showMicrosoft} pending={oauthPending} disabled={busy || providers.loading} onSelect={handleOAuth} />

        {providers.loading && (
          <p role="status" className="akv-faint text-center text-[13px]">
            Loading sign-in options…
          </p>
        )}
        {!providers.loading && providers.failed && <p className="akv-faint text-center text-[13px]">Other sign-in options could not be loaded. Reload the page to retry.</p>}

        {providers.devStudent && (
          <div className="rounded-2xl border border-dashed p-3" style={{ borderColor: "var(--akv-field-line)" }}>
            <Button type="button" variant="secondary" onClick={handleDevelopmentLogin} disabled={busy} loading={devLoading} loadingText="Signing in…">
              <FlaskIcon size={18} />
              Continue as Test Student
            </Button>
            <p className="akv-faint mt-2 text-center text-[12px]">Development only · Dedicated test student · No administrator access</p>
          </div>
        )}

        <p className="akv-muted pt-2 text-center text-[14px]">
          New to Akadverse?{" "}
          <Link href="/signup" className="akv-link">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
