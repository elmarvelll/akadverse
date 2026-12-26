// src/features/auth/password-reset/views/PageView.tsx
//
// Forgot password, reachable at /forgot-password (linked from /login). Three steps on one page:
//   1. email   -> POST /api/password-reset/start    { email }                       -> { resetId, resendAfterSeconds }
//   2. code    -> (kept client-side until step 3; the same OtpInput as sign-up)
//   3. new pw  -> POST /api/password-reset/complete { resetId, code, password }     -> 200, then sign in
//   resend     -> POST /api/password-reset/resend   { resetId }                     -> { resendAfterSeconds }
//
// Server side: src/services/auth/password-reset, built on the sign-up code system (services/auth/signup-otp). `start` answers
// the same whether or not the email has an account, so the code step says "If ... has an Akadverse account".

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { AuthHeading } from "@/features/auth/shared/components/AuthShell";
import { Alert, Button, Field, TextInput } from "@/features/auth/shared/components/ui";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, MailIcon } from "@/features/auth/shared/components/icons";
import { OtpInput } from "@/features/auth/shared/components/otp-input";
import { PasswordInput } from "@/features/auth/shared/components/password-input";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

type Step = "email" | "code" | "password" | "done";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [resetId, setResetId] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/password-reset/start", { email: email.trim().toLowerCase() });
      setResetId(data.resetId);
      setCooldown(data.resendAfterSeconds ?? 60);
      setStep("code");
    } catch (err) {
      setError(messageOf(err, "Couldn't send a reset code. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0 || busy) return;
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const { data } = await api.post("/password-reset/resend", { resetId });
      setCooldown(data.resendAfterSeconds ?? 60);
      setCode("");
      setInfo("A new code is on its way. The previous one no longer works.");
    } catch (err) {
      setError(messageOf(err, "Couldn't send a new code."));
    } finally {
      setBusy(false);
    }
  };

  const complete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.post("/password-reset/complete", { resetId, code, password });
      setStep("done");
    } catch (err) {
      const msg = messageOf(err, "Couldn't update your password. Please try again.");
      setError(msg);
      // A wrong, expired or used-up code is fixed on the code step (where a new one can be requested), not here.
      const status = isAxiosError(err) ? err.response?.status : undefined;
      if (status === 404) setStep("email");
      else if ((status === 400 || status === 429) && /code/i.test(msg)) {
        setCode("");
        setStep("code");
      }
    } finally {
      setBusy(false);
    }
  };

  const signInNow = async () => {
    setBusy(true);
    const res = await signIn("credentials", { email: email.trim().toLowerCase(), password, redirect: false });
    router.push(res?.error ? "/login" : "/");
  };

  return (
    <>
      {step !== "done" && (
        <AuthHeading
          title={step === "email" ? "Reset your password" : step === "code" ? "Enter the code" : "Choose a new password"}
          subtitle={
            step === "email" ? (
              "Enter the email you signed up with and we'll send you a 6-digit code."
            ) : step === "code" ? (
              <>
                If <strong className="font-semibold" style={{ color: "var(--akv-ink)" }}>{email}</strong> has an Akadverse account, a code is on its way. It expires in 5 minutes.
              </>
            ) : (
              "Make it something you haven't used here before."
            )
          }
        />
      )}

      {step === "email" && (
        <form onSubmit={start} className="space-y-5">
          <Field label="Email" htmlFor="fp-email">
            <TextInput
              id="fp-email"
              icon={<MailIcon />}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="e.g. you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy} loading={busy} loadingText="Sending code…">
            Send reset code <ArrowRightIcon size={18} />
          </Button>
        </form>
      )}

      {step === "code" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (code.length === 6) {
              setError("");
              setInfo("");
              setStep("password");
            }
          }}
          className="space-y-5"
        >
          <OtpInput id="fp-otp" value={code} onChange={(v) => { setCode(v); setError(""); }} label="6-digit reset code" />
          {error && <Alert>{error}</Alert>}
          {info && !error && <Alert tone="success">{info}</Alert>}
          <Button type="submit" disabled={code.length !== 6}>
            Continue <ArrowRightIcon size={18} />
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); setInfo(""); }} className="akv-text-btn akv-muted inline-flex items-center gap-1.5 !font-medium">
              <ArrowLeftIcon size={16} /> Use a different email
            </button>
            <p className="akv-muted text-[14px]">
              Didn&apos;t get it?{" "}
              <button type="button" onClick={resend} disabled={cooldown > 0 || busy} className="akv-text-btn tabular-nums">
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
            </p>
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={complete} className="space-y-4">
          <input type="email" autoComplete="username" value={email} readOnly hidden />
          <Field label="New password" htmlFor="fp-password">
            <PasswordInput id="fp-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
          </Field>
          <Field label="Confirm new password" htmlFor="fp-confirm">
            <PasswordInput id="fp-confirm" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} placeholder="Type it again" minLength={8} autoComplete="new-password" />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy || !password || !confirm} loading={busy} loadingText="Updating password…" className="!mt-6">
            Update password
          </Button>
        </form>
      )}

      {step === "done" && (
        <div className="text-center">
          <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl" style={{ background: "var(--akv-success-bg)", color: "var(--akv-success-ink)" }}>
            <CheckIcon size={30} strokeWidth={2.25} />
          </span>
          <h1 className="akv-display text-[30px] sm:text-[34px]">Password updated</h1>
          <p className="akv-muted mx-auto mt-2.5 max-w-[340px] text-[15px] leading-relaxed">You can now sign in with your new password.</p>
          <Button type="button" onClick={signInNow} loading={busy} loadingText="Signing in…" className="mt-8">
            Continue to Akadverse <ArrowRightIcon size={18} />
          </Button>
        </div>
      )}

      {step !== "done" && (
        <p className="akv-muted pt-8 text-center text-[14px]">
          Remembered it?{" "}
          <Link href="/login" className="akv-link">
            Back to sign in
          </Link>
        </p>
      )}
    </>
  );
}
