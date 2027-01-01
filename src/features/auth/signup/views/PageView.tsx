// src/features/auth/signup/views/PageView.tsx
//
// Signup uses approved institutions and role-specific domains from the backend.
// Students and lecturers share one form; institution changes reset the
// active form and show an animated loading stage until its configuration is ready.

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AuthHeading } from "@/features/auth/shared/components/AuthShell";
import { Alert, ContinueWith } from "@/features/auth/shared/components/ui";
import { UserIcon } from "@/features/auth/shared/components/icons";
import { AuthSelect } from "@/components/auth-select";
import InstitutionPicker, { type InstitutionSelection } from "@/features/auth/signup/InstitutionPicker";
import { ListedSignup } from "@/features/auth/signup/ListedSignup";
import { SignupFormStage } from "@/features/auth/signup/SignupFormStage";
import { SignupFormLoading } from "@/features/auth/signup/SignupFormLoading";
import type { SignupStep } from "@/features/auth/signup/types";
import type { SignupRole } from "@/services/institutions/policy";
import { authErrorMessage } from "@/features/auth/shared/auth-error-message";
import { MICROSOFT_PROVIDER_ID, useSignInProviders } from "@/features/auth/shared/hooks/use-sign-in-providers";

// Signed Google signup context and auth errors are read with useSearchParams.
export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpForm />
    </Suspense>
  );
}

const OAUTH_ERRORS: Record<string, string> = {
  google_domain: "Use a verified email matching your selected institution and role.",
  google_unverified: "Google couldn't verify that email address. Please use a verified account.",
};

function SignUpForm() {
  const searchParams = useSearchParams();
  const googleToken = searchParams.get("google");
  const microsoftToken = searchParams.get("microsoft");
  const conflictingProviders = googleToken !== null && microsoftToken !== null;
  const hasOAuthIdentity = googleToken !== null || microsoftToken !== null;
  const errorCode = searchParams.get("error");
  const urlError = errorCode && Object.hasOwn(OAUTH_ERRORS, errorCode) ? OAUTH_ERRORS[errorCode] : authErrorMessage(errorCode);

  // The selected institution and role determine the email domain.
  const [institutionLoading, setInstitutionLoading] = useState(false);
  const [institution, setInstitution] = useState<InstitutionSelection | null>(null);
  const [localPart, setLocalPart] = useState("");
  const [accountType, setAccountType] = useState<SignupRole>("student");
  const [step, setStep] = useState<SignupStep>("details");
  const isStudent = accountType === "student";
  const [oauthPending, setOauthPending] = useState<"google" | "microsoft" | null>(null);
  const [oauthError, setOauthError] = useState("");
  const providers = useSignInProviders();

  const handleOAuth = async (provider: "google" | "microsoft") => {
    if (oauthPending || providers.loading) return;
    setOauthError("");
    try {
      setOauthPending(provider);
      await signIn(provider === "microsoft" ? MICROSOFT_PROVIDER_ID : "google", { callbackUrl: "/" });
    } catch {
      setOauthError(`${provider === "microsoft" ? "Microsoft" : "Google"} sign-in could not start. Check your connection and try again.`);
    } finally {
      setOauthPending(null);
    }
  };

  // Past the first step only its own screen shows.
  const started = step !== "details";

  return (
    <>
      <AuthHeading
        title={step === "otp" ? "Check your email" : step === "confirm" ? "Confirm your details" : "Join Akadverse"}
        subtitle={step === "confirm" ? "This is what your university has about you." : started ? undefined : isStudent ? "Create your student account." : "Create your lecturer account."}
      />

      <div className="space-y-5">
        {(oauthError || urlError) && <Alert>{oauthError || urlError}</Alert>}

        {/* Hidden, not removed, while the code is entered: going back must come back to the same choices. */}
        <div className="space-y-4" hidden={started}>
          <AuthSelect
            id="su-role"
              label="Role"
              placeholder="Select your role"
              icon={<UserIcon />}
              value={accountType}
              onChange={(v) => { setInstitutionLoading(!!institution || institutionLoading); setInstitution(null); setLocalPart(""); setAccountType(v as SignupRole); }}
              // HOD and DAPU are given to a lecturer by their university, so nobody signs up as one.
              options={[{ value: "student", label: "Student" }, { value: "faculty", label: "Lecturer" }]}
            />
          <InstitutionPicker role={accountType} onChange={setInstitution} onLoadingChange={setInstitutionLoading} />
        </div>

        {conflictingProviders || (hasOAuthIdentity && !googleToken && !microsoftToken) ? <Alert>Use one valid sign-in provider link at a time. Please start sign-up again.</Alert> : <SignupFormStage stage={institutionLoading ? "institution-loading" : institution ? `${institution.id}:${institution.role}:${institution.domain}` : "choose-institution"}>
        {institutionLoading ? <SignupFormLoading /> : institution && institution.role === accountType ? (
          <ListedSignup
            key={`${institution.id}:${accountType}:${institution.domain}`}
            kind={isStudent ? "student" : "staff"}
            institution={institution}
            localPart={localPart}
            onLocalPartChange={setLocalPart}
            googleToken={googleToken}
            microsoftToken={microsoftToken}
            onStepChange={setStep}
          />
        ) : <p className="akv-muted text-[14px]">Choose your institution to continue.</p>}
        </SignupFormStage>}

        {!hasOAuthIdentity && !started && (
          // Which options exist is only known after a request, so they ease in instead of pushing the links below down.
          <SignupFormStage stage={providers.loading ? "providers-loading" : "providers"}>
            <ContinueWith google={providers.google} microsoft={providers.microsoft} pending={oauthPending} disabled={providers.loading} onSelect={handleOAuth} />
            {!providers.loading && !providers.google && !providers.microsoft && <p className="akv-faint text-center text-[13px]">{providers.failed ? "Sign-in options could not be loaded. Reload the page to retry." : "Social sign-in is unavailable in this environment. You can sign up with email instead."}</p>}
          </SignupFormStage>
        )}

        {!started && (
          <p className="akv-muted pt-2 text-center text-[14px]">
            Already have an account?{" "}
            <Link href="/login" className="akv-link">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
