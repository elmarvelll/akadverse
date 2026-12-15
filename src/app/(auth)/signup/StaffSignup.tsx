// src/app/(auth)/signup/StaffSignup.tsx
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
import { PasswordInput } from "../../components/auth/password-input";
import { EmailDomainInput } from "../../components/email-domain-input";
import { AuthSelect } from "../../components/auth-select";
import { Alert, Button, Field, TextInput } from "../../components/auth/ui";
import { ArrowRightIcon, PinIcon, UserIcon } from "../../components/auth/icons";
import { SignupOtpStep } from "./SignupOtpStep";
import { SignupFormStage } from "./SignupFormStage";
import { SignupFormLoading, SignupLoadError } from "./SignupFormLoading";
import type { InstitutionSelection } from "./InstitutionPicker";
import type { AccountTypeRole } from "@/lib/account-domains";
import type { SignupStep } from "./types";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StaffSignup({
  institution,
  localPart,
  onLocalPartChange,
  accountType,
  onStepChange,
}: {
  institution: InstitutionSelection;
  localPart: string;
  onLocalPartChange: (v: string) => void;
  accountType: Exclude<AccountTypeRole, "student">;
  onStepChange: (step: SignupStep) => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", password: "", location: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<{ id: string; email: string; cooldown: number } | null>(null);

  // Faculty and HOD also choose a College and Department (dropdowns from the E-Learning database).
  const needsDepartment = institution.academicAvailable && (accountType === "faculty" || accountType === "hod");
  const [orgOptions, setOrgOptions] = useState<{ colleges: { id: string; code: string; name: string }[]; departments: { id: string; collegeId: string; name: string }[] } | null>(null);
  const [orgError, setOrgError] = useState("");
  const [orgAttempt, setOrgAttempt] = useState(0);
  const [collegeId, setCollegeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  useEffect(() => {
    if (!needsDepartment) return;
    const controller = new AbortController();
    api.get("/signup/student/options", { params: { institutionId: institution.id }, signal: controller.signal, timeout: 10000 })
      .then((r) => { if (!controller.signal.aborted) setOrgOptions({ colleges: r.data.colleges, departments: r.data.departments }); })
      .catch(() => { if (!controller.signal.aborted) setOrgError("We couldn't load your college and department options. Please try again."); });
    return () => controller.abort();
  }, [needsDepartment, institution.id, orgAttempt]);
  const departmentsOfCollege = useMemo(() => orgOptions?.departments.filter((d) => d.collegeId === collegeId) ?? [], [orgOptions, collegeId]);

  const updateField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((current) => ({ ...current, [key]: e.target.value }));

  const sendDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/signup/staff/start", { ...form, institutionId: institution.id, accountType, localPart, ...(needsDepartment ? { collegeId, departmentId } : {}) });
      setPending({ id: data.pendingId, email: data.email, cooldown: data.resendAfterSeconds });
      onStepChange("otp");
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
      <SignupFormStage stage="verification">
      <SignupOtpStep
        key={pending.id}
        email={pending.email}
        pendingId={pending.id}
        initialCooldown={pending.cooldown}
        verifyPath="/signup/staff/verify"
        resendPath="/signup/staff/resend"
        onVerified={afterVerified}
        onBack={() => { setPending(null); setError(""); onStepChange("details"); }}
      />
      </SignupFormStage>
    );
  }

  const loading = needsDepartment && !orgOptions && !orgError;
  return (
    <SignupFormStage stage={loading ? "loading" : orgError ? "error" : "details"}>
    {loading ? <SignupFormLoading academicFields={2} message="Loading your college and department options…" /> : orgError ? <SignupLoadError message={orgError} onRetry={() => { setOrgError(""); setOrgAttempt(n => n + 1); }} /> : (
    <form aria-busy={busy} onSubmit={sendDetails} className="space-y-4" data-testid="staff-form">
      <Alert tone="info">Your requested staff role requires administrator review. Verifying your email does not grant academic staff access.</Alert>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="su-first">
          <TextInput id="su-first" icon={<UserIcon />} type="text" placeholder="First name" value={form.firstName} onChange={updateField("firstName")} required autoComplete="given-name" />
        </Field>
        <Field label="Last name" htmlFor="su-last">
          <TextInput id="su-last" icon={<UserIcon />} type="text" placeholder="Last name" value={form.lastName} onChange={updateField("lastName")} required autoComplete="family-name" />
        </Field>
      </div>
      <Field label={<>Location <span className="akv-faint font-normal">(optional)</span></>} htmlFor="su-location">
        <TextInput id="su-location" icon={<PinIcon />} type="text" placeholder="Location" value={form.location} onChange={updateField("location")} />
      </Field>
      {needsDepartment && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AuthSelect
            id="su-college" label="College" placeholder="Select college" loading={!orgOptions && !error}
            value={collegeId} onChange={(v) => { setCollegeId(v); setDepartmentId(""); }}
            options={(orgOptions?.colleges ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))}
          />
          <AuthSelect
            id="su-department" label="Department" placeholder="Select department"
            value={departmentId} onChange={setDepartmentId} disabled={!collegeId}
            options={departmentsOfCollege.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>
      )}
      <Field label="Email" htmlFor="su-email">
        <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={onLocalPartChange} />
      </Field>
      <Field label="Password" htmlFor="su-password">
        <PasswordInput id="su-password" value={form.password} onChange={updateField("password")} placeholder="At least 8 characters" minLength={8} autoComplete="new-password" showStrength />
      </Field>
      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy || (needsDepartment && !orgOptions)} loading={busy} loadingText="Sending code…" className="!mt-6">
        Send verification code <ArrowRightIcon size={18} />
      </Button>
    </form>
    )}
    </SignupFormStage>
  );
}
