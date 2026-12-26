// src/features/auth/onboard/views/PageView.tsx
//
// "Add your school" (/onboard, linked from the bottom of /signup). Roles plan, phase 3:
//   Four steps in one frame (components/WizardFrame.tsx), which lists them in a sidebar.
//   Step 1:    verify email. POST /api/onboarding/start (a code goes to the future admin's login email), then
//              POST /api/onboarding/verify (sets the requester cookie and returns the request)
//   Steps 2-4: institution, personal information, documents (components/RequestWizard.tsx).
//              Then POST /api/onboarding/upload-url per file (browser uploads to private storage) and /api/onboarding/submit
//   After that: "Request sent successfully". Approved: an emailed link sets the password (/set-password). Rejected: the
//   form opens again with the reason, to fix and resend.
// Every rule is checked again on the server.

"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import api from "@/lib/http/axios";
import { AuthHeading } from "@/features/auth/shared/components/AuthShell";
import { Alert, TextInput } from "@/features/auth/shared/components/ui";
import { OtpInput } from "@/features/auth/shared/components/otp-input";
import { RequestWizard } from "@/features/auth/onboard/components/RequestWizard";
import { FieldCheckIcon, FieldCheckMessage, type CheckState } from "@/features/auth/onboard/components/FieldCheck";
import { Row, STEP, WizardFrame } from "@/features/auth/onboard/components/WizardFrame";
import { messageOf, type RequestView } from "@/features/auth/onboard/components/request";

// The "request sent" screen: one narrow column in the middle of the page.
function Centered({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-20 sm:py-24">
      <div className="w-full min-w-0 max-w-[440px]">{children}</div>
    </main>
  );
}

export default function OnboardPage() {
  const [step, setStep] = useState<"loading" | "email" | "code" | "form" | "status">("loading");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [request, setRequest] = useState<RequestView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const sidebar = { collapsed, setCollapsed };

  // A requester who already confirmed their email (cookie) goes straight to their unfinished request.
  useEffect(() => {
    api.get<{ request: RequestView | null }>("/onboarding").then(({ data }) => {
      if (data.request) { setRequest(data.request); setStep("form"); }
      else setStep("email");
    }).catch(() => setStep("email"));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Shortly after typing stops, ask whether the email can be used. A failed check shows nothing: sending checks again.
  const typed = email.trim().toLowerCase();
  const complete = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(typed);
  const [checked, setChecked] = useState<{ email: string; problem: string | null } | null>(null);
  const [failedFor, setFailedFor] = useState("");
  const result = complete && checked?.email === typed ? checked : null;
  const emailState: CheckState = result ? (result.problem ? "problem" : "ok") : complete && failedFor !== typed ? "checking" : "idle";
  useEffect(() => {
    if (step !== "email" || !complete || checked?.email === typed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api.post<{ problem: string | null }>("/onboarding/check-email", { email: typed }, { signal: controller.signal })
        .then(({ data }) => setChecked({ email: typed, problem: data.problem })).catch(() => { if (!controller.signal.aborted) setFailedFor(typed); });
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [step, typed, complete, checked]);

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setBusy(true); setError("");
    try {
      const { data } = await api.post("/onboarding/start", { email: email.trim().toLowerCase() });
      setCooldown(data.resendAfterSeconds ?? 60); setCode(""); setStep("code");
    } catch (err) { setError(messageOf(err, "We couldn't send a code. Please try again.")); }
    finally { setBusy(false); }
  };

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const { data } = await api.post<{ request: RequestView }>("/onboarding/verify", { email: email.trim().toLowerCase(), code });
      setRequest(data.request);
      setStep(data.request.status === "DRAFT" || data.request.status === "REJECTED" ? "form" : "status");
    } catch (err) { setError(messageOf(err, "That code didn't work. Please try again.")); }
    finally { setBusy(false); }
  };

  if (step === "loading") return <WizardFrame step={STEP.email} sidebar={sidebar} subtitle="Loading…" />;

  if (step === "email") return (
    <WizardFrame step={STEP.email} sidebar={sidebar} busy={busy} onSubmit={sendCode} alerts={error && <Alert>{error}</Alert>}
      submit={{ label: "Send me a code", busyLabel: "Sending code…", disabled: !email.trim() || !!result?.problem }}>
      <Row label="Email address" htmlFor="onboard-email" alignTop>
        <TextInput id="onboard-email" type="email" autoComplete="email" aria-required="true" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="Email address"
          className={result?.problem ? "akv-control-error" : ""} aria-invalid={!!result?.problem} aria-describedby="onboard-email-status" trailing={<FieldCheckIcon state={emailState} />} />
        <FieldCheckMessage id="onboard-email-status" state={emailState} problem={result?.problem ?? null} okText="This email can be used." />
      </Row>
    </WizardFrame>
  );

  if (step === "code") return (
    <WizardFrame step={STEP.email} sidebar={sidebar} busy={busy} onSubmit={verify} alerts={error && <Alert>{error}</Alert>}
      subtitle="Enter the code we emailed you. It expires in 10 minutes."
      submit={{ label: "Continue", busyLabel: "Checking…", disabled: code.length !== 6 }}
      below={<button type="button" className="akv-text-btn mx-auto mt-5" disabled={cooldown > 0 || busy} onClick={() => sendCode()}>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}</button>}>
      <Row label="Email address">
        <div className="akv-control justify-between gap-3 px-2.5">
          <span className="truncate text-[15px] text-[var(--akv-ink)]" title={email}>{email}</span>
          <button type="button" className="akv-link shrink-0 text-[13px]" disabled={busy} aria-label="Change email" onClick={() => { setStep("email"); setError(""); }}>Change</button>
        </div>
      </Row>
      <Row label="6-digit code" htmlFor="onboard-code">
        <OtpInput id="onboard-code" label="6-digit code" hideLabel value={code} onChange={setCode} disabled={busy} />
      </Row>
    </WizardFrame>
  );

  if (step === "status" && request) return <RequestSent request={request} />;
  return request ? <RequestWizard initial={request} sidebar={sidebar} onSent={(view) => { setRequest(view); setStep("status"); }} /> : null;
}

// After "Send request", and whenever the requester comes back while it's being reviewed.
function RequestSent({ request }: { request: RequestView }) {
  return (
    <Centered>
      <AuthHeading title="Request sent successfully" subtitle={<>We&apos;re reviewing your request for <strong>{request.universityName}</strong>.</>} />
      <Alert tone="success">When it&apos;s approved, we&apos;ll email <strong>{request.email}</strong> a link to set your password.</Alert>
      <Link href="/login" className="akv-btn akv-btn-primary mt-7">Back to log in</Link>
    </Centered>
  );
}
