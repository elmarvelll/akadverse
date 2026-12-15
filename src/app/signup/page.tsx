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
import { ThemeToggle } from "../components/theme-toggle";
import { AuthVisualPanel } from "../components/auth-visual-panel";
import { AuthSelect } from "../components/auth-select";
import InstitutionPicker, { type InstitutionSelection } from "./InstitutionPicker";
import { StudentSignup } from "./StudentSignup";
import { StaffSignup } from "./StaffSignup";
import { SignupFormStage } from "./SignupFormStage";
import { SignupFormLoading } from "./SignupFormLoading";
import { useThemePreference } from "@/hooks/use-theme-preference";
import { ACCOUNT_TYPES, type AccountTypeRole } from "@/lib/account-domains";
import { authErrorMessage } from "@/lib/auth-error-message";
import { useSignInProviders } from "@/hooks/use-sign-in-providers";

// Small inline Google "G" logo used on the "Sign up with Google" button.
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.9 19 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4c-7.4 0-13.8 4.2-17.7 10.7z" />
      <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6C29.6 35 26.9 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C10.1 39.7 16.5 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.6 5.6C41.6 36.4 44 30.7 44 24c0-1.3-.1-2.7-.4-3.5z" />
    </svg>
  );
}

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
  const { isDarkMode, setIsDarkMode } = useThemePreference();

  // The selected institution and role determine the email domain.
  const [institutionLoading, setInstitutionLoading] = useState(false);
  const [institution, setInstitution] = useState<InstitutionSelection | null>(null);
  const [localPart, setLocalPart] = useState("");
  const [accountType, setAccountType] = useState<AccountTypeRole>("student");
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

  return (
    <div className={`min-h-screen font-sans relative overflow-hidden transition-colors ${isDarkMode ? "bg-black" : "bg-gray-100"}`}>
      <ThemeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode((prev) => !prev)} />

      <div
        className={`w-full lg:w-[52%] flex flex-col justify-center items-center px-5 sm:px-12 lg:px-16 xl:px-20 relative z-10 min-h-screen transition-colors ${
          isDarkMode ? "bg-black" : "bg-gray-100"
        }`}
      >
        <div className="max-w-[430px] w-full min-w-0 mx-auto lg:mx-0 py-16 sm:py-10 flex flex-col items-center">
          <div className="mb-8 sm:mb-10 text-left flex flex-col items-center">
            <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 leading-tight text-center ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              Join AkadVerse
            </h1>
            <p className={`text-sm sm:text-base text-center ${isDarkMode ? "text-[#c4c4c4]" : "text-gray-600"}`}>
              {isStudent ? "Create your student account." : "Create your account."}
            </p>
          </div>

          <div className="w-full space-y-4 mb-8">
            {(googleError || urlError) && (
              <div role="alert" className={`text-sm p-3 rounded-lg ${isDarkMode ? "text-red-300 bg-red-900/30" : "text-red-800 bg-red-100"}`}>{googleError || urlError}</div>
            )}

            {!googleToken && (
              <AuthSelect
                id="su-role"
                label="Role"
                placeholder="Select your role"
                isDarkMode={isDarkMode}
                value={accountType}
                onChange={(v) => { setInstitutionLoading(!!institution || institutionLoading); setInstitution(null); setLocalPart(""); setAccountType(v as AccountTypeRole); }}
                options={ACCOUNT_TYPES.map((t) => ({ value: t.role, label: t.label }))}
              />
            )}

            <InstitutionPicker role={isStudent ? "student" : accountType} isDarkMode={isDarkMode} onChange={setInstitution} onLoadingChange={setInstitutionLoading} />
            <SignupFormStage stage={institutionLoading ? "institution-loading" : institution ? `${institution.id}:${institution.role}:${institution.domain}` : "choose-institution"}>
            {institutionLoading ? <SignupFormLoading isDarkMode={isDarkMode} /> : institution && institution.role === (isStudent ? "student" : accountType) ? (isStudent ? (
              <StudentSignup
                key={`${institution.id}:${institution.domain}`}
                institution={institution}
                isDarkMode={isDarkMode}
                localPart={localPart}
                onLocalPartChange={setLocalPart}
                accountType={accountType}
                googleToken={googleToken}
              />
            ) : (
              <StaffSignup
                key={`${institution.id}:${accountType}:${institution.domain}`}
                institution={institution}
                isDarkMode={isDarkMode}
                localPart={localPart}
                onLocalPartChange={setLocalPart}
                accountType={accountType as Exclude<AccountTypeRole, "student">}
              />
            )) : <p className={`py-2 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Choose your institution to continue.</p>}
            </SignupFormStage>

            {!googleToken && providers.google && (
              <>
                <div className="flex items-center gap-3 py-1">
                  <div className={`flex-1 h-px ${isDarkMode ? "bg-white/10" : "bg-gray-200"}`} />
                  <span className={`text-xs ${isDarkMode ? "text-[#a3a3a3]" : "text-gray-500"}`}>or</span>
                  <div className={`flex-1 h-px ${isDarkMode ? "bg-white/10" : "bg-gray-200"}`} />
                </div>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={googleLoading}
                  className={`w-full py-3 border rounded-full font-semibold text-sm flex items-center justify-center gap-2.5 transition disabled:opacity-50 disabled:cursor-not-allowed ${
                    isDarkMode ? "bg-[#171717] border-[#262626] text-white hover:bg-[#1f1f1f]" : "bg-white border-gray-300 text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {googleLoading ? "Redirecting…" : (<><GoogleMark /> Continue with Google</>)}
                </button>
              </>
            )}

            {!googleToken && !providers.loading && !providers.google && <p className="text-sm text-gray-500">{providers.failed ? "Google sign-in options could not be loaded. Reload the page to retry." : "Google sign-in is unavailable in this environment. You can sign up with email instead."}</p>}

            <p className={`text-sm text-center pt-1 ${isDarkMode ? "text-[#c4c4c4]" : "text-gray-600"}`}>
              Already have an account?{" "}
              <Link href="/login" className={`font-semibold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <AuthVisualPanel isDarkMode={isDarkMode} />
    </div>
  );
}
