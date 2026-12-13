// src/app/signup/SignupOtpStep.tsx
//
// Step 2 of every sign-up (Student, Faculty, HOD, DAPU): enter the 6-digit code emailed to the address being signed up,
// with resend (countdown while the cooldown runs) and a way back to the details. `onVerified` runs once the server has
// accepted the code and created the account (the caller then signs the person in). Submits on its own once all six
// digits are in, so pasting / autofilling the code is one step.

"use client";

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { OtpInput } from "../components/otp-input";
import { Alert, Button } from "../components/auth/ui";
import { ArrowLeftIcon, MailIcon } from "../components/auth/icons";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function SignupOtpStep({
  email,
  pendingId,
  initialCooldown,
  verifyPath,
  resendPath,
  onVerified,
  onBack,
  notice,
}: {
  email: string;
  pendingId: string;
  initialCooldown: number;
  verifyPath: string;
  resendPath: string;
  onVerified: () => Promise<void>;
  onBack: () => void;
  notice?: React.ReactNode;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const lastAutoSubmitted = useRef("");

  // Resend countdown (ticks only while a cooldown is running).
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy || code.length !== 6) return; // ignore a second submit while one is running
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await api.post(verifyPath, { pendingId, code });
    } catch (err) {
      setError(messageOf(err, "Couldn't verify the code. Please try again."));
      setBusy(false);
      return;
    }
    await onVerified();
  };

  // Auto-submit once per distinct full code (so a wrong code isn't re-sent in a loop).
  const onCodeChange = (v: string) => {
    setCode(v);
    if (error) setError("");
    if (v.length === 6 && v !== lastAutoSubmitted.current) {
      lastAutoSubmitted.current = v;
      queueMicrotask(() => formRef.current?.requestSubmit());
    }
  };

  const resend = async () => {
    if (resending || cooldown > 0) return;
    setResending(true);
    setError("");
    setInfo("");
    try {
      const { data } = await api.post(resendPath, { pendingId });
      setCooldown(data.resendAfterSeconds);
      setCode("");
      lastAutoSubmitted.current = "";
      setInfo("A new code is on its way. The previous one no longer works.");
    } catch (err) {
      setError(messageOf(err, "Couldn't send a new code."));
    } finally {
      setResending(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={verify} className="space-y-5" data-testid="otp-step">
      <div className="flex items-start gap-3 rounded-2xl border p-4" style={{ borderColor: "var(--akv-line)", background: "var(--akv-surface)" }}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: "var(--akv-chip)", color: "var(--akv-chip-ink)" }}>
          <MailIcon size={20} />
        </span>
        <p className="akv-muted text-[14px] leading-relaxed">
          We sent a 6-digit code to <strong className="break-all font-semibold" style={{ color: "var(--akv-ink)" }}>{email}</strong>. Enter it below to finish creating your account.
        </p>
      </div>
      {notice}
      <OtpInput value={code} onChange={onCodeChange} disabled={busy} />
      {error && <Alert>{error}</Alert>}
      {info && !error && <Alert tone="success">{info}</Alert>}
      <Button type="submit" disabled={busy || code.length !== 6} loading={busy} loadingText="Verifying…">
        Verify and create account
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={busy || resending} onClick={onBack} className="akv-text-btn inline-flex items-center gap-1.5 !font-medium akv-muted">
          <ArrowLeftIcon size={16} />
          Change my details
        </button>
        <p className="akv-muted text-[14px]">
          Didn&apos;t get it?{" "}
          <button type="button" onClick={resend} disabled={cooldown > 0 || busy || resending} aria-busy={resending} className="akv-text-btn tabular-nums">
            {resending ? "Sending a new code…" : cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </button>
        </p>
      </div>
    </form>
  );
}
