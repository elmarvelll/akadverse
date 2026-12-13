// src/app/signup/page.tsx
//
// The "create account" page, reachable at /signup. People from any university type their whole institutional email; the
// Role field decides which form follows:
//   - Student -> the full student flow (StudentSignup.tsx): academic details, emailed 6-digit OTP, then the account is
//     created in the Main DB (User) and the E-Learning DB (StudentProfile). Also used for a NEW Google user arriving
//     with ?google=<server-signed token> (see the signIn callback in src/lib/auth.ts).
//   - Faculty / HOD / DAPU -> StaffSignup.tsx: details, the same emailed 6-digit OTP, then the account is created (roles are
//     never granted by this selector; see services/auth/staff-signup/staff-role.ts). Faculty and HOD also pick a College
//     and Department (DAPU is university-wide).
// Google / Microsoft buttons only show when those providers are configured (always in development). Microsoft signs EXISTING accounts in; it
// never creates one (see src/lib/auth.ts).

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AuthHeading, AuthShell } from "../components/auth/AuthShell";
import { Alert, ContinueWith } from "../components/auth/ui";
import { UserIcon } from "../components/auth/icons";
import { AuthSelect } from "../components/auth-select";
import { StudentSignup } from "./StudentSignup";
import { StaffSignup } from "./StaffSignup";
import type { SignupStep } from "./types";
import { ACCOUNT_TYPES, type AccountTypeRole } from "@/lib/account-domains";
import { authErrorMessage } from "@/lib/auth-error-message";
import { MICROSOFT_PROVIDER_ID, providerNotSetUp, useSignInProviders } from "@/hooks/use-sign-in-providers";

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpForm />
    </Suspense>
  );
}

const OAUTH_ERRORS: Record<string, string> = {
  google_domain: "That looks like a personal Google account. Use the Google account your university gave you to sign up.",
  google_unverified: "Google couldn't verify that email address. Please use a verified account.",
  microsoft_no_account: "There's no Akadverse account for that Microsoft email yet. Create one below first — after that you can sign in with Microsoft.",
};

function SignUpForm() {
  const searchParams = useSearchParams();
  const googleToken = searchParams.get("google");
  const errorCode = searchParams.get("error");
  const urlError = errorCode && Object.hasOwn(OAUTH_ERRORS, errorCode) ? OAUTH_ERRORS[errorCode] : authErrorMessage(errorCode);

  // Kept here so switching role doesn't lose it.
  const [email, setEmail] = useState("");
  const [accountType, setAccountType] = useState<AccountTypeRole>("student");
  const isStudent = googleToken ? true : accountType === "student";
  const [step, setStep] = useState<SignupStep>("details");
  const [oauthPending, setOauthPending] = useState<"google" | "microsoft" | null>(null);
  const [oauthError, setOauthError] = useState("");
  const providers = useSignInProviders();

  const handleOAuth = async (which: "google" | "microsoft") => {
    if (oauthPending) return;
    if (!providers[which]) return setOauthError(providerNotSetUp(which));
    setOauthError("");
    setOauthPending(which);
    try {
      await signIn(which === "google" ? "google" : MICROSOFT_PROVIDER_ID, { callbackUrl: "/" });
    } catch {
      setOauthError(`${which === "google" ? "Google" : "Microsoft"} sign-in could not start. Check your connection and try again.`);
    } finally {
      setOauthPending(null);
    }
  };

  const onOtp = step === "otp";

  return (
    <AuthShell>
      <AuthHeading
        title={onOtp ? "Check your email" : googleToken ? "Finish signing up" : "Join Akadverse"}
        subtitle={
          onOtp
            ? undefined
            : googleToken
              ? "Google verified your email. Add your academic details to finish."
              : isStudent
                ? "Set up your student account with your institutional email."
                : "Set up your staff account with your institutional email."
        }
      />

      <div className="space-y-5">
        {urlError && !oauthError && <Alert>{urlError}</Alert>}

        {!googleToken && !onOtp && (
          <AuthSelect
            id="su-role"
            label="I am a"
            placeholder="Select your role"
            icon={<UserIcon />}
            value={accountType}
            onChange={(v) => setAccountType(v as AccountTypeRole)}
            options={ACCOUNT_TYPES.map((t) => ({ value: t.role, label: t.label }))}
          />
        )}

        {isStudent ? (
          <StudentSignup email={email} onEmailChange={setEmail} googleToken={googleToken} onStepChange={setStep} />
        ) : (
          <StaffSignup
            key={accountType}
            email={email}
            onEmailChange={setEmail}
            accountType={accountType as Exclude<AccountTypeRole, "student">}
            onStepChange={setStep}
          />
        )}

        {!googleToken && !onOtp && (
          <>
            <ContinueWith google={providers.showGoogle} microsoft={providers.showMicrosoft} pending={oauthPending} disabled={providers.loading} onSelect={handleOAuth} />
            {/* Next to the buttons, not at the top: the form above is long enough to push the top off screen. */}
            {oauthError && <Alert>{oauthError}</Alert>}
          </>
        )}

        {!onOtp && (
          <p className="akv-muted pt-2 text-center text-[14px]">
            Already have an account?{" "}
            <Link href="/login" className="akv-link">
              Sign in
            </Link>
          </p>
        )}

        {!onOtp && (
          <p className="akv-muted text-center text-[13px]">
            By signing up, you agree to our{" "}
            <Link href="/terms" target="_blank" className="akv-legal-link">Terms of Use</Link> and{" "}
            <Link href="/privacy" target="_blank" className="akv-legal-link">Privacy Policy</Link>.
          </p>
        )}
      </div>
    </AuthShell>
  );
}
