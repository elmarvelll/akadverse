// src/app/signup/page.tsx
//
// Signup uses approved institutions and role-specific domains from the backend.
// Student and staff forms retain their OTP flows; institution changes reset the
// active form and show an animated loading stage until its configuration is ready.

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AuthHeading, AuthShell } from "../components/auth/AuthShell";
import { Alert, ContinueWith } from "../components/auth/ui";
import { UserIcon } from "../components/auth/icons";
import { AuthSelect } from "../components/auth-select";
import InstitutionPicker, { type InstitutionSelection } from "./InstitutionPicker";
import { StudentSignup } from "./StudentSignup";
import { StaffSignup } from "./StaffSignup";
import { SignupFormStage } from "./SignupFormStage";
import { SignupFormLoading } from "./SignupFormLoading";
import type { SignupStep } from "./types";
import { ACCOUNT_TYPES, type AccountTypeRole } from "@/lib/account-domains";
import { authErrorMessage } from "@/lib/auth-error-message";
import { useSignInProviders } from "@/hooks/use-sign-in-providers";

// Signed Google signup context and auth errors are read with useSearchParams.
export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpForm />
    </Suspense>
  );
}

const GOOGLE_ERRORS: Record<string, string> = {
  google_domain: "Use a verified student email matching the institution you select.",
  google_unverified: "Google couldn't verify that email address. Please use a verified account.",
};

function SignUpForm() {
  const searchParams = useSearchParams();
  const googleToken = searchParams.get("google");
  const errorCode = searchParams.get("error");
  const urlError = errorCode && Object.hasOwn(GOOGLE_ERRORS, errorCode) ? GOOGLE_ERRORS[errorCode] : authErrorMessage(errorCode);

  // The selected institution and role determine the email domain.
  const [institutionLoading, setInstitutionLoading] = useState(false);
  const [institution, setInstitution] = useState<InstitutionSelection | null>(null);
  const [localPart, setLocalPart] = useState("");
  const [accountType, setAccountType] = useState<AccountTypeRole>("student");
  const [step, setStep] = useState<SignupStep>("details");
  const isStudent = googleToken ? true : accountType === "student";
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const providers = useSignInProviders();

  const handleGoogle = async () => {
    if (googleLoading) return;
    setGoogleError("");
    try {
      setGoogleLoading(true);
      await signIn("google", { callbackUrl: "/" });
    } catch {
      setGoogleError("Google sign-in could not start. Check your connection and try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const onOtp = step === "otp";

  return (
    <AuthShell>
      <AuthHeading
        title={onOtp ? "Check your email" : "Join Akadverse"}
        subtitle={onOtp ? undefined : isStudent ? "Create your student account." : "Create your account."}
      />

      <div className="space-y-5">
        {(googleError || urlError) && <Alert>{googleError || urlError}</Alert>}

        {/* Hidden, not removed, while the code is entered: "Change my details" must come back to the same choices. */}
        <div className="space-y-4" hidden={onOtp}>
          {!googleToken && (
            <AuthSelect
              id="su-role"
              label="Role"
              placeholder="Select your role"
              icon={<UserIcon />}
              value={accountType}
              onChange={(v) => { setInstitutionLoading(!!institution || institutionLoading); setInstitution(null); setLocalPart(""); setAccountType(v as AccountTypeRole); }}
              options={ACCOUNT_TYPES.map((t) => ({ value: t.role, label: t.label }))}
            />
          )}
          <InstitutionPicker role={isStudent ? "student" : accountType} onChange={setInstitution} onLoadingChange={setInstitutionLoading} />
        </div>

        <SignupFormStage stage={institutionLoading ? "institution-loading" : institution ? `${institution.id}:${institution.role}:${institution.domain}` : "choose-institution"}>
        {institutionLoading ? <SignupFormLoading academicFields={isStudent ? 4 : accountType === "dapu" ? 0 : 2} /> : institution && institution.role === (isStudent ? "student" : accountType) ? (isStudent ? (
          <StudentSignup
            key={`${institution.id}:${institution.domain}`}
            institution={institution}
            localPart={localPart}
            onLocalPartChange={setLocalPart}
            googleToken={googleToken}
            onStepChange={setStep}
          />
        ) : (
          <StaffSignup
            key={`${institution.id}:${accountType}:${institution.domain}`}
            institution={institution}
            localPart={localPart}
            onLocalPartChange={setLocalPart}
            accountType={accountType as Exclude<AccountTypeRole, "student">}
            onStepChange={setStep}
          />
        )) : <p className="akv-muted text-[14px]">Choose your institution to continue.</p>}
        </SignupFormStage>

        {!googleToken && !onOtp && (
          // Which options exist is only known after a request, so they ease in instead of pushing the links below down.
          <SignupFormStage stage={providers.loading ? "providers-loading" : "providers"}>
            <ContinueWith google={providers.google} microsoft={false} pending={googleLoading ? "google" : null} onSelect={handleGoogle} />
            {!providers.loading && !providers.google && <p className="akv-faint text-center text-[13px]">{providers.failed ? "Google sign-in options could not be loaded. Reload the page to retry." : "Google sign-in is unavailable in this environment. You can sign up with email instead."}</p>}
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
      </div>
    </AuthShell>
  );
}
