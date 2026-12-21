// src/features/auth/signup/SignupOtpStep.tsx
//
// Step 2 of every sign-up (Student, Faculty, HOD, DAPU): enter the 6-digit code emailed to the address being signed up,
// with resend (countdown while the cooldown runs) and a way back to the details. `onVerified` runs once the server has
// accepted the code and created the account (the caller then signs the person in).
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { OtpInput } from "@/features/auth/shared/components/otp-input";
import { Alert, Button } from "@/features/auth/shared/components/ui";
import { ArrowLeftIcon } from "@/features/auth/shared/components/icons";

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
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);

  // Resend countdown (ticks only while a cooldown is running).
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return; // ignore a second submit while one is running
    setBusy(true);
    setError("");
    try {
      await api.post(verifyPath, { pendingId, code });
    } catch (err) {
      setError(messageOf(err, "Couldn't verify the code. Please try again."));
      setBusy(false);
      return;
    }
    await onVerified();
  };

  const resend = async () => {
    if (resending || cooldown > 0) return;
    setResending(true);
    setError("");
    try {
      const { data } = await api.post(resendPath, { pendingId });
      setCooldown(data.resendAfterSeconds);
      setCode("");
    } catch (err) {
      setError(messageOf(err, "Couldn't send a new code."));
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={verify} className="space-y-5" data-testid="otp-step">
      <p className="akv-muted text-[15px] leading-relaxed">
        We sent a 6-digit code to <strong className="break-all font-semibold" style={{ color: "var(--akv-ink)" }}>{email}</strong>. Enter it below to finish creating your account.
      </p>
      {notice}
      <OtpInput value={code} onChange={setCode} disabled={busy} autoFocus={false} />
      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy || code.length !== 6} loading={busy} loadingText="Verifying…">
        Verify and create account
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={busy || resending} onClick={onBack} className="akv-text-btn inline-flex items-center gap-1.5">
          <ArrowLeftIcon size={16} />
          Change my details
        </button>
        <button type="button" onClick={resend} disabled={cooldown > 0 || busy || resending} aria-busy={resending} className="akv-text-btn tabular-nums">
          {resending ? "Sending a new code…" : cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
