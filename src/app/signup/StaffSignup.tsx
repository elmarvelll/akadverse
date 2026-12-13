// src/app/signup/StaffSignup.tsx
//
// Faculty / HOD / DAPU sign-up: details -> emailed 6-digit OTP to that exact address -> account created -> signed in.
// Same verification as students (services/auth/signup-otp). Faculty and HOD also pick a College and Department (DAPU is
// university-wide). Choosing a role here never grants it — see services/auth/staff-signup/staff-role.ts.

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { PasswordInput } from "../components/password-input";
import { AuthSelect } from "../components/auth-select";
import { Alert, Button, Field, SectionLabel, TextInput } from "../components/auth/ui";
import { ArrowRightIcon, MailIcon, PinIcon, UserIcon } from "../components/auth/icons";
import { SignupOtpStep } from "./SignupOtpStep";
import type { AccountTypeRole } from "@/lib/account-domains";
import type { SignupStep } from "./types";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StaffSignup({
  email,
  onEmailChange,
  accountType,
  onStepChange,
}: {
  email: string;
  onEmailChange: (v: string) => void;
  accountType: Exclude<AccountTypeRole, "student">;
  onStepChange?: (step: SignupStep) => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", password: "", location: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPendingState] = useState<{ id: string; email: string; cooldown: number } | null>(null);
  const setPending = (p: typeof pending) => {
    setPendingState(p);
    onStepChange?.(p ? "otp" : "details");
  };

  // Faculty and HOD also choose a College and Department (dropdowns from the E-Learning database).
  const needsDepartment = accountType === "faculty" || accountType === "hod";
  const [orgOptions, setOrgOptions] = useState<{ colleges: { id: string; code: string; name: string }[]; departments: { id: string; collegeId: string; name: string }[] } | null>(null);
  const [collegeId, setCollegeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  useEffect(() => {
    if (!needsDepartment || orgOptions) return;
    api.get("/signup/student/options").then((r) => setOrgOptions({ colleges: r.data.colleges, departments: r.data.departments })).catch(() => setError("Couldn't load the college and department options. Please refresh."));
  }, [needsDepartment, orgOptions]);
  const departmentsOfCollege = useMemo(() => orgOptions?.departments.filter((d) => d.collegeId === collegeId) ?? [], [orgOptions, collegeId]);

  const updateField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((current) => ({ ...current, [key]: e.target.value }));

  const sendDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/signup/staff/start", { ...form, accountType, email, ...(needsDepartment ? { collegeId, departmentId } : {}) });
      setPending({ id: data.pendingId, email: data.email, cooldown: data.resendAfterSeconds });
    } catch (err) {
      setError(messageOf(err, "Couldn't start sign-up. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  // The account now exists: start a normal session.
  const afterVerified = async () => {
    if (!pending) return;
    const res = await signIn("credentials", { email: pending.email, password: form.password, redirect: false });
    router.push(res?.error ? "/login" : "/");
  };

  if (pending) {
    return (
      <SignupOtpStep
        key={pending.id}
        email={pending.email}
        pendingId={pending.id}
        initialCooldown={pending.cooldown}
        verifyPath="/signup/staff/verify"
        resendPath="/signup/staff/resend"
        onVerified={afterVerified}
        onBack={() => { setPending(null); setError(""); }}
      />
    );
  }

  return (
    <form onSubmit={sendDetails} className="space-y-4" data-testid="staff-form">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="su-first">
          <TextInput id="su-first" icon={<UserIcon />} type="text" placeholder="First name" value={form.firstName} onChange={updateField("firstName")} required autoComplete="given-name" />
        </Field>
        <Field label="Last name" htmlFor="su-last">
          <TextInput id="su-last" icon={<UserIcon />} type="text" placeholder="Last name" value={form.lastName} onChange={updateField("lastName")} required autoComplete="family-name" />
        </Field>
      </div>

      <Field label="Institutional email" htmlFor="su-email" hint="Use the email address your university gave you.">
        <TextInput
          id="su-email" icon={<MailIcon />} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          placeholder="you@university.edu" value={email} onChange={(e) => onEmailChange(e.target.value)} required
        />
      </Field>

      {needsDepartment && (
        <>
          <SectionLabel>Where you work</SectionLabel>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AuthSelect
              id="su-college" label="College" placeholder="Select college" loading={!orgOptions && !error}
              value={collegeId} onChange={(v) => { setCollegeId(v); setDepartmentId(""); }}
              options={(orgOptions?.colleges ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))}
            />
            <AuthSelect
              id="su-department" label="Department" placeholder={collegeId ? "Select department" : "Choose a college first"}
              value={departmentId} onChange={setDepartmentId} disabled={!collegeId}
              options={departmentsOfCollege.map((d) => ({ value: d.id, label: d.name }))}
            />
          </div>
        </>
      )}

      <Field label={<>Location <span className="akv-faint font-normal">(optional)</span></>} htmlFor="su-location">
        <TextInput id="su-location" icon={<PinIcon />} type="text" placeholder="Office or campus location" value={form.location} onChange={updateField("location")} />
      </Field>

      <Field label="Password" htmlFor="su-password">
        <PasswordInput id="su-password" value={form.password} onChange={updateField("password")} placeholder="Password (at least 8 characters)" minLength={8} autoComplete="new-password" showStrength />
      </Field>

      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy} loading={busy} loadingText="Sending code…" className="!mt-6">
        Send verification code <ArrowRightIcon size={18} />
      </Button>
      <p className="akv-faint text-center text-[12.5px]">We&apos;ll email a 6-digit code to confirm the address is yours.</p>
    </form>
  );
}
