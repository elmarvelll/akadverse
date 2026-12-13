// src/app/signup/StudentSignup.tsx
//
// Student sign-up: details -> emailed 6-digit OTP -> account created (Main DB User + E-Learning StudentProfile) -> signed in.
//
// The form never decides anything security-relevant: the server re-checks the email and re-validates College -> Department -> Programme -> Level against the E-Learning database.
// A new Google user arrives here with a server-signed `googleToken`; their institutional email is shown locked
// (from the token, not typed) and no password is asked for.

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { PasswordInput } from "../components/password-input";
import { AuthSelect } from "../components/auth-select";
import { Alert, Button, Field, SectionLabel, TextInput } from "../components/auth/ui";
import { ArrowRightIcon, GoogleMark, IdCardIcon, MailIcon, UserIcon } from "../components/auth/icons";
import { SignupOtpStep } from "./SignupOtpStep";
import type { SignupStep } from "./types";

interface Options {
  colleges: { id: string; code: string; name: string }[];
  departments: { id: string; collegeId: string; name: string }[];
  programmes: { id: string; departmentId: string; code: string; name: string }[];
  levels: { value: number; label: string }[];
}

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StudentSignup({
  email,
  onEmailChange,
  googleToken,
  onStepChange,
}: {
  email: string;
  onEmailChange: (v: string) => void;
  googleToken: string | null;
  onStepChange?: (step: SignupStep) => void;
}) {
  const router = useRouter();
  const [options, setOptions] = useState<Options | null>(null);
  const [optionsError, setOptionsError] = useState("");
  const [optionsTry, setOptionsTry] = useState(0); // bump to retry the fetch
  const [google, setGoogle] = useState<{ email: string; firstName: string; lastName: string } | null>(null);
  const [googleError, setGoogleError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [matric, setMatric] = useState("");
  const [password, setPassword] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [level, setLevel] = useState("");

  const [step, setStepState] = useState<SignupStep>("details");
  const setStep = (s: SignupStep) => {
    setStepState(s);
    onStepChange?.(s);
  };
  const [pending, setPending] = useState<{ id: string; email: string; mode: "create" | "link"; cooldown: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<Options>("/signup/student/options").then((r) => setOptions(r.data)).catch(() => setOptionsError("Couldn't load the academic options."));
  }, [optionsTry]);

  useEffect(() => {
    if (!googleToken) return;
    api
      .get("/signup/student/google-context", { params: { token: googleToken } })
      .then((r) => {
        setGoogle(r.data);
        setFirstName((v) => v || r.data.firstName);
        setLastName((v) => v || r.data.lastName);
      })
      .catch((e) => setGoogleError(messageOf(e, "Your Google sign-up link expired. Please continue with Google again.")));
  }, [googleToken]);

  const departments = useMemo(() => options?.departments.filter((d) => d.collegeId === collegeId) ?? [], [options, collegeId]);
  const programmes = useMemo(() => options?.programmes.filter((p) => p.departmentId === departmentId) ?? [], [options, departmentId]);

  const sendDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/signup/student/start", {
        firstName, lastName, matricNumber: matric, collegeId, departmentId, programmeId, level: Number(level),
        ...(googleToken ? { googleToken } : { email, password }),
      });
      setPending({ id: data.pendingId, email: data.email, mode: data.mode, cooldown: data.resendAfterSeconds });
      setStep("otp");
    } catch (err) {
      setError(messageOf(err, "Couldn't start sign-up. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  // The account now exists in both databases: start a normal session.
  const afterVerified = async () => {
    if (!pending) return;
    if (googleToken) {
      await signIn("google", { callbackUrl: "/" });
      return;
    }
    const res = await signIn("credentials", { email: pending.email, password, redirect: false });
    router.push(res?.error ? "/login" : "/");
  };

  // ------------------------------- step 2: the code ----------------------------------------------------------------
  if (step === "otp" && pending) {
    return (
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
            You already have an Akadverse account with this email. We&apos;ll add your student profile to it — your existing password stays the same.
          </Alert>
        )}
      />
    );
  }

  // ------------------------------- step 1: details -----------------------------------------------------------------
  if (googleToken && googleError) {
    return <Alert>{googleError}</Alert>;
  }
  return (
    <form onSubmit={sendDetails} className="space-y-4" data-testid="student-form">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="su-first">
          <TextInput id="su-first" icon={<UserIcon />} type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" placeholder="Bolu" />
        </Field>
        <Field label="Last name" htmlFor="su-last">
          <TextInput id="su-last" icon={<UserIcon />} type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" placeholder="Adeleye" />
        </Field>
      </div>

      {googleToken ? (
        <Field label="Email (verified by Google)">
          <div className="akv-chip !mt-0" data-testid="full-email">
            <GoogleMark size={16} />
            <span className="min-w-0 break-all">{google?.email ?? "…"}</span>
          </div>
        </Field>
      ) : (
        <Field label="Institutional email" htmlFor="su-email" hint="Use the email address your university gave you.">
          <TextInput
            id="su-email" icon={<MailIcon />} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            placeholder="you@university.edu" value={email} onChange={(e) => onEmailChange(e.target.value)} required
          />
        </Field>
      )}

      <SectionLabel>Academic details</SectionLabel>

      {optionsError && (
        <Alert
          action={
            <button type="button" onClick={() => { setOptionsError(""); setOptionsTry((t) => t + 1); }} className="shrink-0 font-semibold underline">
              Try again
            </button>
          }
        >
          {optionsError}
        </Alert>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthSelect
          id="su-college" label="College" placeholder="Select college" loading={!options && !optionsError}
          value={collegeId} onChange={(v) => { setCollegeId(v); setDepartmentId(""); setProgrammeId(""); }}
          options={(options?.colleges ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))}
        />
        <AuthSelect
          id="su-department" label="Department" placeholder={collegeId ? "Select department" : "Choose a college first"}
          value={departmentId} onChange={(v) => { setDepartmentId(v); setProgrammeId(""); }} disabled={!collegeId}
          options={departments.map((d) => ({ value: d.id, label: d.name }))}
        />
        <AuthSelect
          id="su-programme" label="Programme" placeholder={departmentId ? "Select programme" : "Choose a department first"}
          value={programmeId} onChange={setProgrammeId} disabled={!departmentId}
          options={programmes.map((p) => ({ value: p.id, label: p.name }))}
        />
        <AuthSelect
          id="su-level" label="Level" placeholder="Select level" loading={!options && !optionsError}
          value={level} onChange={setLevel}
          options={(options?.levels ?? []).map((l) => ({ value: String(l.value), label: l.label }))}
        />
      </div>

      <Field label="Matric number" htmlFor="su-matric">
        <TextInput id="su-matric" icon={<IdCardIcon />} type="text" value={matric} onChange={(e) => setMatric(e.target.value)} required autoCapitalize="characters" autoCorrect="off" placeholder="e.g. 21CG029384" />
      </Field>

      {!googleToken && (
        <Field label="Password" htmlFor="su-password">
          <PasswordInput id="su-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
        </Field>
      )}

      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy || !options} loading={busy} loadingText="Sending code…" className="!mt-6">
        {!options && !optionsError ? "Loading form…" : (<>Send verification code <ArrowRightIcon size={18} /></>)}
      </Button>
      <p className="akv-faint text-center text-[12.5px]">We&apos;ll email a 6-digit code to confirm the address is yours.</p>
    </form>
  );
}

