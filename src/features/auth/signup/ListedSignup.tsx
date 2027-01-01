// src/features/auth/signup/ListedSignup.tsx
//
// Sign-up for students and lecturers, after the role and university: email -> emailed 6-digit code -> their details from
// the list their university uploaded, read only, and a password -> account created -> signed in.
//
// They type only their email. The server finds them on the list, and sends their details only once the code has shown
// that the email is theirs. If they aren't on the list, they see how to contact their school's admin. New Google and
// Microsoft users have their verified email shown locked, and choose no password.
import { clearRejectedSignupCache } from "@/lib/cache/institutions/browser";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { EmailDomainInput } from "@/components/email-domain-input";
import { PasswordInput } from "@/features/auth/shared/components/password-input";
import { Alert, Button, Field } from "@/features/auth/shared/components/ui";
import { ArrowLeftIcon, ArrowRightIcon, GoogleMark, MicrosoftMark } from "@/features/auth/shared/components/icons";
import { SignupOtpStep } from "@/features/auth/signup/SignupOtpStep";
import { SignupFormStage } from "@/features/auth/signup/SignupFormStage";
import { SignupFormLoading } from "@/features/auth/signup/SignupFormLoading";
import type { InstitutionSelection } from "@/features/auth/signup/InstitutionPicker";
import type { SignupKind, SignupStep } from "@/features/auth/signup/types";
import type { VerifiedLecturer } from "@/services/auth/staff-signup/verify-staff-signup";
import type { VerifiedStudent } from "@/services/auth/student-signup/verify-student-signup";
import { signupOAuthProviders } from "@/features/auth/signup/oauth-signup";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

/** Opens an email to the school's support address. Shows nothing when the school hasn't set one. */
function ContactAdmin({ supportEmail, subject, children }: { supportEmail: string | null; subject: string; children: string }) {
  if (!supportEmail) return null;
  return <a className="akv-link" href={`mailto:${supportEmail}?subject=${encodeURIComponent(subject)}`}>{children}</a>;
}

type Verified = VerifiedStudent | VerifiedLecturer;

/** What the university has about them. Nothing here can be edited. */
function Details({ kind, details }: { kind: SignupKind; details: Verified["details"] }) {
  const rows: [string, string | null][] = [
    ["Full name", details.name],
    ["School email", details.email],
    ["University", details.university],
    ...("staffId" in details ? [
      ["Staff ID", details.staffId],
      ["Department", details.department],
    ] : [
      ["Matric number", details.matricNumber],
      ["Registration number", details.regNumber],
      ["Department", details.department],
      ["Programme", details.programme],
      ["Level", `${details.level} Level`],
      ["Year of admission", String(details.admissionYear)],
    ]) satisfies [string, string | null][],
  ];
  return (
    <dl data-testid={`${kind}-details`} className="overflow-hidden rounded-xl border" style={{ borderColor: "var(--akv-line)" }}>
      {rows.filter(([, value]) => value).map(([label, value], index) => (
        <div key={label} className={`grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 px-4 py-2.5 text-[14px] ${index ? "border-t" : ""}`} style={{ borderColor: "var(--akv-line)" }}>
          <dt className="akv-muted">{label}</dt>
          <dd className="break-words font-medium" style={{ color: "var(--akv-ink)" }}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ListedSignup({
  kind,
  institution,
  localPart,
  onLocalPartChange,
  googleToken,
  microsoftToken,
  onStepChange,
}: {
  kind: SignupKind;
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
  const [identity, setIdentity] = useState<{ email: string } | null>(null);
  const [identityError, setIdentityError] = useState("");

  const [step, setStepState] = useState<SignupStep>("details");
  const setStep = (next: SignupStep) => { setStepState(next); onStepChange(next); };
  const [pending, setPending] = useState<{ id: string; email: string; mode: "create" | "link"; cooldown: number } | null>(null);
  const [verified, setVerified] = useState<Verified | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notOnList, setNotOnList] = useState(false);

  useEffect(() => {
    if (!oauthToken) return;
    const controller = new AbortController();
    api
      .get(oauth.contextPath, { params: { token: oauthToken, institutionId: institution.id, role: institution.role }, signal: controller.signal, timeout: 10000 })
      .then((r) => { if (!controller.signal.aborted) setIdentity(r.data); })
      .catch((e) => { if (!controller.signal.aborted) setIdentityError(messageOf(e, `Your ${oauth.name} sign-up link expired. Please continue with ${oauth.name} again.`)); });
    return () => controller.abort();
  }, [oauthToken, oauth.contextPath, oauth.name, institution.id, institution.role]);

  const fail = (err: unknown, fallback: string) => {
    clearRejectedSignupCache(err, institution.id);
    setNotOnList(isAxiosError(err) && err.response?.status === 404);
    setError(messageOf(err, fallback));
  };
  const startAgain = () => { setStep("details"); setVerified(null); setPassword(""); setError(""); setNotOnList(false); };

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotOnList(false);
    try {
      const { data } = await api.post(`/signup/${kind}/start`, { institutionId: institution.id, ...(oauthToken ? { [oauth.tokenField]: oauthToken } : { localPart }) });
      setPending({ id: data.pendingId, email: data.email, mode: data.mode, cooldown: data.resendAfterSeconds });
      setStep("otp");
    } catch (err) {
      fail(err, "Couldn't start sign-up. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !pending || !verified) return;
    setBusy(true);
    setError("");
    try {
      await api.post(`/signup/${kind}/complete`, { pendingId: pending.id, token: verified.token, ...(verified.needsPassword ? { password } : {}) });
    } catch (err) {
      fail(err, "Couldn't create your account. Please try again.");
      setBusy(false);
      return;
    }
    // The account now exists in both databases: start a normal session. An older account keeps its own password.
    if (oauthToken) { await signIn(oauth.providerId, { callbackUrl: "/" }); return; }
    const res = verified.needsPassword ? await signIn("credentials", { email: pending.email, password, redirect: false }) : null;
    router.push(!res || res.error ? "/login" : "/");
  };

  const problem = error && (
    <Alert>
      {error}
      {notOnList && institution.supportEmail && <span className="mt-1.5 block"><ContactAdmin supportEmail={institution.supportEmail} subject="Please add me to AkadVerse">Contact your school&apos;s admin</ContactAdmin></span>}
    </Alert>
  );

  if (step === "otp" && pending) {
    return (
      <SignupFormStage stage="verification">
        <SignupOtpStep
          key={pending.id}
          email={pending.email}
          pendingId={pending.id}
          initialCooldown={pending.cooldown}
          verifyPath={`/signup/${kind}/verify`}
          resendPath={`/signup/${kind}/resend`}
          purpose="see your details"
          submitLabel="Verify"
          backLabel="Change my email"
          onVerified={(answer) => { setVerified(answer as Verified); setError(""); setStep("confirm"); }}
          onBack={startAgain}
        />
      </SignupFormStage>
    );
  }

  if (step === "confirm" && pending && verified) {
    return (
      <SignupFormStage stage="confirm">
        <form aria-busy={busy} onSubmit={createAccount} className="space-y-4" data-testid={`${kind}-confirm`}>
          <Details kind={kind} details={verified.details} />
          <p className="akv-hint">
            Something wrong? {institution.supportEmail
              ? <ContactAdmin supportEmail={institution.supportEmail} subject="My details on AkadVerse are wrong">Contact your school&apos;s admin</ContactAdmin>
              : "Ask your school's admin to correct it."}
          </p>
          {verified.needsPassword ? (
            <Field label="Create a password" htmlFor="su-password">
              <PasswordInput id="su-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
            </Field>
          ) : pending.mode === "link" && (
            <Alert tone="info">You already have an AkadVerse account with this email. We&apos;ll add these details to it, and you sign in the way you always have.</Alert>
          )}
          {problem}
          <Button type="submit" disabled={busy} loading={busy} loadingText="Creating your account…" className="!mt-6">Confirm and create account</Button>
          <button type="button" disabled={busy} onClick={startAgain} className="akv-text-btn inline-flex items-center gap-1.5"><ArrowLeftIcon size={16} />Not you? Start again</button>
        </form>
      </SignupFormStage>
    );
  }

  if (oauthToken && identityError) return <Alert>{identityError}</Alert>;
  const loading = !!oauthToken && !identity;
  return (
    <SignupFormStage stage={loading ? "loading" : "details"}>
      {loading ? <SignupFormLoading message={`Checking your ${oauth.name} account…`} /> : (
        <form aria-busy={busy} onSubmit={sendEmail} className="space-y-4" data-testid={`${kind}-form`}>
          {oauthToken ? (
            <Field label={`School email (verified by ${oauth.name})`}>
              <div className="akv-chip !mt-0">
                {oauthProvider === "microsoft" ? <MicrosoftMark size={16} /> : <GoogleMark size={16} />}
                <span className="min-w-0 break-all" data-testid="full-email">{identity?.email ?? "…"}</span>
              </div>
            </Field>
          ) : (
            <Field label="School email" htmlFor="su-email">
              <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={(value) => { onLocalPartChange(value); setError(""); setNotOnList(false); }} />
            </Field>
          )}
          {problem}
          <Button type="submit" disabled={busy} loading={busy} loadingText="Finding you…" className="!mt-6">Continue <ArrowRightIcon size={18} /></Button>
        </form>
      )}
    </SignupFormStage>
  );
}
