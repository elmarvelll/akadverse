// src/app/(auth)/signup/StudentSignup.tsx
//
// Student sign-up: details -> emailed 6-digit OTP -> account created (Main DB User + E-Learning StudentProfile) -> signed in.
//
// The form never decides anything security-relevant: the server rebuilds the email from local part + the Student role,
// re-checks the domain, and re-validates College -> Department -> Programme -> Level against the E-Learning database.
// A new Google user arrives here with a server-signed `googleToken`; their institutional email is shown locked
// (from the token, not typed) and no password is asked for.

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { EmailDomainInput } from "../../components/email-domain-input";
import { PasswordInput } from "../../components/auth/password-input";
import { AuthSelect } from "../../components/auth-select";
import { Alert, Button, Field, SectionLabel, TextInput } from "../../components/auth/ui";
import { ArrowRightIcon, GoogleMark, IdCardIcon, UserIcon } from "../../components/auth/icons";
import { SignupOtpStep } from "./SignupOtpStep";
import { SignupFormStage } from "./SignupFormStage";
import { SignupFormLoading, SignupLoadError } from "./SignupFormLoading";
import type { InstitutionSelection } from "./InstitutionPicker";
import type { SignupStep } from "./types";

interface Options {
  colleges: { id: string; code: string; name: string }[];
  departments: { id: string; collegeId: string; name: string }[];
  programmes: { id: string; departmentId: string; code: string; name: string }[];
  levels: { value: number; label: string }[];
  studentDomain: string;
}

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StudentSignup({
  institution,
  localPart,
  onLocalPartChange,
  googleToken,
  onStepChange,
}: {
  institution: InstitutionSelection;
  localPart: string;
  onLocalPartChange: (v: string) => void;
  googleToken: string | null;
  onStepChange: (step: SignupStep) => void;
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
  const setStep = (next: SignupStep) => { setStepState(next); onStepChange(next); };
  const [pending, setPending] = useState<{ id: string; email: string; mode: "create" | "link"; cooldown: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get<Options>("/signup/student/options", { params: { institutionId: institution.id }, signal: controller.signal, timeout: 10000 })
      .then((r) => { if (!controller.signal.aborted) setOptions(r.data); })
      .catch(() => { if (!controller.signal.aborted) setOptionsError("We couldn't load your signup options. Please try again."); });
    return () => controller.abort();
  }, [optionsTry, institution.id]);

  useEffect(() => {
    if (!googleToken) return;
    const controller = new AbortController();
    api
      .get("/signup/student/google-context", { params: { token: googleToken }, signal: controller.signal, timeout: 10000 })
      .then((r) => {
        if (controller.signal.aborted) return;
        setGoogle(r.data);
        setFirstName((v) => v || r.data.firstName);
        setLastName((v) => v || r.data.lastName);
      })
      .catch((e) => { if (!controller.signal.aborted) setGoogleError(messageOf(e, "Your Google sign-up link expired. Please continue with Google again.")); });
    return () => controller.abort();
  }, [googleToken]);

  const departments = useMemo(() => options?.departments.filter((d) => d.collegeId === collegeId) ?? [], [options, collegeId]);
  const programmes = useMemo(() => options?.programmes.filter((p) => p.departmentId === departmentId) ?? [], [options, departmentId]);

  const sendDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/signup/student/start", {
        institutionId: institution.id, firstName, lastName, matricNumber: matric, collegeId, departmentId, programmeId, level: Number(level),
        ...(googleToken ? { googleToken } : { localPart, password }),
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
  if (googleToken && googleError) {
    return <Alert>{googleError}</Alert>;
  }
  const loading = (!options && !optionsError) || (!!googleToken && !google);
  return (
    <SignupFormStage stage={loading ? "loading" : optionsError ? "error" : "details"}>
    {loading ? <SignupFormLoading academicFields={institution.academicAvailable ? 4 : 0} message={googleToken && !google ? "Checking your Google account…" : institution.academicAvailable ? "Loading your academic options…" : "Getting your form ready…"} /> : optionsError ? <SignupLoadError message={optionsError} onRetry={() => { setOptionsError(""); setOptionsTry(t => t + 1); }} /> : (
    <form aria-busy={busy} onSubmit={sendDetails} className="space-y-4" data-testid="student-form">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="su-first">
          <TextInput id="su-first" icon={<UserIcon />} type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" placeholder="First name" />
        </Field>
        <Field label="Last name" htmlFor="su-last">
          <TextInput id="su-last" icon={<UserIcon />} type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" placeholder="Last name" />
        </Field>
      </div>

      {googleToken ? (
        <Field label="Email (verified by Google)">
          <div className="akv-chip !mt-0">
            <GoogleMark size={16} />
            <span className="min-w-0 break-all" data-testid="full-email">{google?.email ?? "…"}</span>
          </div>
        </Field>
      ) : (
        <Field label="Email" htmlFor="su-email">
          <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={onLocalPartChange} />
        </Field>
      )}

      {institution.academicAvailable ? <>
      <SectionLabel>Academic details</SectionLabel>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthSelect
          id="su-college" label="College" placeholder="Select college" loading={!options && !optionsError}
          value={collegeId} onChange={(v) => { setCollegeId(v); setDepartmentId(""); setProgrammeId(""); }}
          options={(options?.colleges ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))}
        />
        <AuthSelect
          id="su-department" label="Department" placeholder="Select department"
          value={departmentId} onChange={(v) => { setDepartmentId(v); setProgrammeId(""); }} disabled={!collegeId}
          options={departments.map((d) => ({ value: d.id, label: d.name }))}
        />
        <AuthSelect
          id="su-programme" label="Programme" placeholder="Select programme"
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
        <TextInput id="su-matric" icon={<IdCardIcon />} type="text" value={matric} onChange={(e) => setMatric(e.target.value)} required autoCapitalize="characters" autoCorrect="off" placeholder="Matric number" />
      </Field>
      </> : <Alert tone="info">Your institution’s academic workspace is being onboarded. You can verify your account now; academic courses and materials will remain unavailable.</Alert>}

      {!googleToken && (
        <Field label="Password" htmlFor="su-password">
          <PasswordInput id="su-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
        </Field>
      )}

      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy || !options} loading={busy} loadingText="Sending code…" className="!mt-6">
        Send verification code <ArrowRightIcon size={18} />
      </Button>
    </form>
    )}
    </SignupFormStage>
  );
}
