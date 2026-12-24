// src/features/auth/signup/views/PageView.tsx
//
// Signup uses approved institutions and role-specific domains from the backend.
// Student and staff forms retain their OTP flows; institution changes reset the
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
import { StudentSignup } from "@/features/auth/signup/StudentSignup";
import { StaffSignup } from "@/features/auth/signup/StaffSignup";
import { SignupFormStage } from "@/features/auth/signup/SignupFormStage";
import { SignupFormLoading } from "@/features/auth/signup/SignupFormLoading";
import type { SignupStep } from "@/features/auth/signup/types";
import { ACCOUNT_TYPES, type AccountTypeRole } from "@/lib/account-domains";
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
  const [accountType, setAccountType] = useState<AccountTypeRole>("student");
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

  const onOtp = step === "otp";

  return (
    <>
      <AuthHeading
        title={onOtp ? "Check your email" : "Join Akadverse"}
        subtitle={onOtp ? undefined : isStudent ? "Create your student account." : "Create your account."}
      />

      <div className="space-y-5">
        {(oauthError || urlError) && <Alert>{oauthError || urlError}</Alert>}

        {/* Hidden, not removed, while the code is entered: "Change my details" must come back to the same choices. */}
        <div className="space-y-4" hidden={onOtp}>
          <AuthSelect
            id="su-role"
              label="Role"
              placeholder="Select your role"
              icon={<UserIcon />}
              value={accountType}
              onChange={(v) => { setInstitutionLoading(!!institution || institutionLoading); setInstitution(null); setLocalPart(""); setAccountType(v as AccountTypeRole); }}
              // Students, lecturers and DAPU sign up; HODs are lecturers appointed by DAPU (roles plan).
              options={ACCOUNT_TYPES.filter((t) => t.role !== "hod").map((t) => ({ value: t.role, label: t.role === "faculty" ? "Lecturer" : t.label }))}
            />
          <InstitutionPicker role={isStudent ? "student" : accountType} onChange={setInstitution} onLoadingChange={setInstitutionLoading} />
        </div>

        {conflictingProviders || (hasOAuthIdentity && !googleToken && !microsoftToken) ? <Alert>Use one valid sign-in provider link at a time. Please start sign-up again.</Alert> : <SignupFormStage stage={institutionLoading ? "institution-loading" : institution ? `${institution.id}:${institution.role}:${institution.domain}` : "choose-institution"}>
        {institutionLoading ? <SignupFormLoading academicFields={isStudent ? 4 : accountType === "dapu" ? 0 : 2} /> : institution && institution.role === (isStudent ? "student" : accountType) ? 
        (isStudent ? (
          <StudentSignup
            key={`${institution.id}:${institution.domain}`}
            institution={institution}
            localPart={localPart}
            onLocalPartChange={setLocalPart}
            googleToken={googleToken}
            microsoftToken={microsoftToken}
            onStepChange={setStep}
          />
        ) : (
          <StaffSignup
            key={`${institution.id}:${accountType}:${institution.domain}`}
            institution={institution}
            localPart={localPart}
            onLocalPartChange={setLocalPart}
            accountType={accountType as Exclude<AccountTypeRole, "student">}
            googleToken={googleToken}
            microsoftToken={microsoftToken}
            onStepChange={setStep}
          />
        )) : <p className="akv-muted text-[14px]">Choose your institution to continue.</p>}
        </SignupFormStage>}

        {!hasOAuthIdentity && !onOtp && (
          // Which options exist is only known after a request, so they ease in instead of pushing the links below down.
          <SignupFormStage stage={providers.loading ? "providers-loading" : "providers"}>
            <ContinueWith google={providers.google} microsoft={providers.microsoft} pending={oauthPending} disabled={providers.loading} onSelect={handleOAuth} />
            {!providers.loading && !providers.google && !providers.microsoft && <p className="akv-faint text-center text-[13px]">{providers.failed ? "Sign-in options could not be loaded. Reload the page to retry." : "Social sign-in is unavailable in this environment. You can sign up with email instead."}</p>}
          </SignupFormStage>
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
          <p className="akv-faint text-center text-[13px]">
            Work in your university&apos;s ICT department?{" "}
            <Link href="/onboard" className="akv-link">
              Onboard your school on Akadverse
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
