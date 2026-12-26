// src/features/auth/signup/StudentSignup.tsx
//
// Student sign-up: details -> emailed 6-digit OTP -> account created (Main DB User + E-Learning StudentProfile) -> signed in.
//
// The form never decides anything security-relevant: the server rebuilds the email from local part + the Student role,
// re-checks the domain, and finds the student on the list their university uploaded. Programme and level come from there.
// New OAuth users arrive with a provider-specific signup token; their institutional email is shown locked
// (from the token, not typed) and no password is asked for.
import { clearRejectedSignupCache } from "@/lib/cache/institutions/browser";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { EmailDomainInput } from "@/components/email-domain-input";
import { PasswordInput } from "@/features/auth/shared/components/password-input";
import { Alert, Button, Field, TextInput } from "@/features/auth/shared/components/ui";
import { ArrowRightIcon, GoogleMark, MicrosoftMark, IdCardIcon, UserIcon } from "@/features/auth/shared/components/icons";
import { SignupOtpStep } from "@/features/auth/signup/SignupOtpStep";
import { SignupFormStage } from "@/features/auth/signup/SignupFormStage";
import { SignupFormLoading } from "@/features/auth/signup/SignupFormLoading";
import type { InstitutionSelection } from "@/features/auth/signup/InstitutionPicker";
import type { SignupStep } from "@/features/auth/signup/types";

import { signupOAuthProviders } from "@/features/auth/signup/oauth-signup";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StudentSignup({
  institution,
  localPart,
  onLocalPartChange,
  googleToken,
  microsoftToken,
  onStepChange,
}: {
  institution: InstitutionSelection;
  localPart: string;
  onLocalPartChange: (v: string) => void;
  googleToken: string | null;
  microsoftToken?: string | null;
  onStepChange: (step: SignupStep) => void;
}) {
  const router = useRouter();
  const oauthToken = microsoftToken || googleToken;
  const oauthProvider = microsoftToken ? "microsoft" : "google";
  const oauth = signupOAuthProviders[oauthProvider];
  const [identity, setIdentity] = useState<{ email: string; firstName: string; lastName: string } | null>(null);
  const [identityError, setIdentityError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [password, setPassword] = useState("");

  const [step, setStepState] = useState<SignupStep>("details");
  const setStep = (next: SignupStep) => { setStepState(next); onStepChange(next); };
  const [pending, setPending] = useState<{ id: string; email: string; mode: "create" | "link"; cooldown: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!oauthToken) return;
    const controller = new AbortController();
    api
      .get(oauth.contextPath, { params: { token: oauthToken, institutionId: institution.id, role: "student" }, signal: controller.signal, timeout: 10000 })
      .then((r) => {
        if (controller.signal.aborted) return;
        setIdentity(r.data);
        setFirstName((v) => v || r.data.firstName);
        setLastName((v) => v || r.data.lastName);
      })
      .catch((e) => { if (!controller.signal.aborted) setIdentityError(messageOf(e, `Your ${oauth.name} sign-up link expired. Please continue with ${oauth.name} again.`)); });
    return () => controller.abort();
  }, [oauthToken, oauth.contextPath, oauth.name, institution.id]);

  const sendDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/signup/student/start", {
        institutionId: institution.id, firstName, lastName, studentNumber,
        ...(oauthToken ? { [oauth.tokenField]: oauthToken } : { localPart, password }),
      });
      setPending({ id: data.pendingId, email: data.email, mode: data.mode, cooldown: data.resendAfterSeconds });
      setStep("otp");
    } catch (err) {
      clearRejectedSignupCache(err, institution.id);
      setError(messageOf(err, "Couldn't start sign-up. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  // The account now exists in both databases: start a normal session.
  const afterVerified = async () => {
    if (!pending) return;
    if (oauthToken) {
      await signIn(oauth.providerId, { callbackUrl: "/" });
      return;
    }
    const res = await signIn("credentials", { email: pending.email, password, redirect: false });
    router.push(res?.error ? "/login" : "/");
  };

  // ------------------------------- step 2: the code ----------------------------------------------------------------
  if (step === "otp" && pending) {
    return (
      <SignupFormStage stage="verification">
      <SignupOtpStep
        key={pending.id}
        email={pending.email}
        pendingId={pending.id}
        initialCooldown={pending.cooldown}
        verifyPath="/signup/student/verify"
        resendPath="/signup/student/resend"
        onVerified={afterVerified}
        onBack={() => { setStep("details"); setError(""); }}
        notice={pending.mode === "link" && (
          <Alert tone="info">
            You already have an AkadVerse account with this email. We&apos;ll add your student profile to it — your existing password stays the same.
          </Alert>
        )}
      />
      </SignupFormStage>
    );
  }

  // ------------------------------- step 1: details -----------------------------------------------------------------
  if (oauthToken && identityError) {
    return <Alert>{identityError}</Alert>;
  }
  const loading = !!oauthToken && !identity;
  return (
    <SignupFormStage stage={loading ? "loading" : "details"}>
    {loading ? <SignupFormLoading message={`Checking your ${oauth.name} account…`} /> : (
    <form aria-busy={busy} onSubmit={sendDetails} className="space-y-4" data-testid="student-form">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="su-first">
          <TextInput id="su-first" icon={<UserIcon />} type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" placeholder="First name" />
        </Field>
        <Field label="Last name" htmlFor="su-last">
          <TextInput id="su-last" icon={<UserIcon />} type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" placeholder="Last name" />
        </Field>
      </div>

      {oauthToken ? (
        <Field label={`Email (verified by ${oauth.name})`}>
          <div className="akv-chip !mt-0">
            {oauthProvider === "microsoft" ? <MicrosoftMark size={16} /> : <GoogleMark size={16} />}
            <span className="min-w-0 break-all" data-testid="full-email">{identity?.email ?? "…"}</span>
          </div>
        </Field>
      ) : (
        <Field label="Email" htmlFor="su-email">
          <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={onLocalPartChange} />
        </Field>
      )}

      {institution.academicAvailable ? (
      <Field label="Matric or registration number" htmlFor="su-matric">
        <TextInput id="su-matric" icon={<IdCardIcon />} type="text" value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)} required autoCapitalize="characters" autoCorrect="off" placeholder="Matric or registration number" />
      </Field>
      ) : <Alert tone="info">Your institution’s academic workspace is being onboarded. You can verify your account now; academic courses and materials will remain unavailable.</Alert>}

      {!oauthToken && (
        <Field label="Password" htmlFor="su-password">
          <PasswordInput id="su-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
        </Field>
      )}

      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy} loading={busy} loadingText="Sending code…" className="!mt-6">
        Send verification code <ArrowRightIcon size={18} />
      </Button>
    </form>
    )}
    </SignupFormStage>
  );
}
