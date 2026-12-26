// src/features/auth/set-password/views/PageView.tsx
//
// /set-password?token=… — the one-time link a new institution admin gets by email (roles plan, phase 3), and
// admin invites (phase 4). GET /api/set-password checks the link first; POST sets the password once.

"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { AuthHeading } from "@/features/auth/shared/components/AuthShell";
import { Alert, Button, Field } from "@/features/auth/shared/components/ui";
import { PasswordInput } from "@/features/auth/shared/components/password-input";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

function SetPassword() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ email: string }>("/set-password", { params: { token } })
      .then(({ data }) => { setEmail(data.email); setState("ready"); })
      .catch((err) => { setError(messageOf(err, "This link is invalid or has expired.")); setState("invalid"); });
  }, [token]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) { setError("The two passwords don't match. Type the same password in both boxes."); return; }
    setBusy(true); setError("");
    try {
      await api.post("/set-password", { token, password });
      setState("done");
      const result = await signIn("credentials", { email, password, redirect: false });
      router.push(result?.error ? "/login" : "/");
    } catch (err) { setError(messageOf(err, "We couldn't set your password. Please try again.")); }
    finally { setBusy(false); }
  };

  if (state === "checking") return <AuthHeading title="Set your password" subtitle="Checking your link…" />;
  if (state === "invalid") return (
    <>
      <AuthHeading title="This link doesn't work" />
      <Alert>{error}</Alert>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="akv-link">Go to sign in</Link></p>
    </>
  );
  if (state === "done") return <AuthHeading title="Password set" subtitle="Signing you in…" />;
  return (
    <>
      <AuthHeading title="Set your password" subtitle={<>For <strong>{email}</strong>. This link works once.</>} />
      <form onSubmit={submit} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field label="New password" htmlFor="set-password" hint="At least 8 characters. A short sentence is easy to remember and hard to guess.">
          <PasswordInput id="set-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} showStrength />
        </Field>
        <Field label="Type it again" htmlFor="set-password-confirm">
          <PasswordInput id="set-password-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" minLength={8} />
        </Field>
        <Button type="submit" className="w-full" loading={busy} loadingText="Saving…" disabled={password.length < 8 || !confirm}>Set password and sign in</Button>
      </form>
    </>
  );
}

export default function SetPasswordPage() {
  return <Suspense fallback={<AuthHeading title="Set your password" subtitle="Loading…" />}><SetPassword /></Suspense>;
}
