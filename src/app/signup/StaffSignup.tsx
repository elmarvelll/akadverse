// src/app/signup/StaffSignup.tsx
//
// Faculty / HOD / DAPU sign-up: details -> emailed 6-digit OTP to that exact address -> account created -> signed in.
// Same verification as students (services/auth/signup-otp). Faculty and HOD also pick a College and Department (DAPU is
// university-wide). Choosing a role here never grants it — see services/auth/staff-signup/staff-role.ts.

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { PasswordInput } from "../components/password-input";
import { EmailDomainInput } from "../components/email-domain-input";
import { AuthSelect } from "../components/auth-select";
import { SignupOtpStep } from "./SignupOtpStep";
import { SignupFormStage } from "./SignupFormStage";
import { SignupFormLoading, SignupLoadError } from "./SignupFormLoading";
import type { InstitutionSelection } from "./InstitutionPicker";
import type { AccountTypeRole } from "@/lib/account-domains";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StaffSignup({
  institution,
  isDarkMode,
  localPart,
  onLocalPartChange,
  accountType,
}: {
  institution: InstitutionSelection;
  isDarkMode: boolean;
  localPart: string;
  onLocalPartChange: (v: string) => void;
  accountType: Exclude<AccountTypeRole, "student">;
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
        isDarkMode={isDarkMode}
        email={pending.email}
        pendingId={pending.id}
        initialCooldown={pending.cooldown}
        verifyPath="/signup/staff/verify"
        resendPath="/signup/staff/resend"
        onVerified={afterVerified}
        onBack={() => { setPending(null); setError(""); }}
      />
      </SignupFormStage>
    );
  }

  const fieldCls = `w-full px-4 py-3 border rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-base sm:text-sm ${
    isDarkMode ? "bg-[#171717] border-[#262626] text-white placeholder-[#a3a3a3]" : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
  }`;
  const loading = needsDepartment && !orgOptions && !orgError;
  return (
    <SignupFormStage stage={loading ? "loading" : orgError ? "error" : "details"}>
    {loading ? <SignupFormLoading isDarkMode={isDarkMode} academicFields={2} message="Loading your college and department options…" /> : orgError ? <SignupLoadError isDarkMode={isDarkMode} message={orgError} onRetry={() => { setOrgError(""); setOrgAttempt(n => n + 1); }} /> : (
    <form aria-busy={busy} onSubmit={sendDetails} className="space-y-4" data-testid="staff-form">
      <p className="text-sm text-gray-500">Your requested staff role requires administrator review. Verifying your email does not grant academic staff access.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input type="text" aria-label="First name" placeholder="First name" value={form.firstName} onChange={updateField("firstName")} required className={fieldCls} />
        <input type="text" aria-label="Last name" placeholder="Last name" value={form.lastName} onChange={updateField("lastName")} required className={fieldCls} />
      </div>
      <input type="text" aria-label="Location (optional)" placeholder="Location (optional)" value={form.location} onChange={updateField("location")} className={fieldCls} />
      {needsDepartment && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AuthSelect
            id="su-college" label="College" placeholder="Select college" isDarkMode={isDarkMode} loading={!orgOptions && !error}
            value={collegeId} onChange={(v) => { setCollegeId(v); setDepartmentId(""); }}
            options={(orgOptions?.colleges ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))}
          />
          <AuthSelect
            id="su-department" label="Department" placeholder="Select department" isDarkMode={isDarkMode}
            value={departmentId} onChange={setDepartmentId} disabled={!collegeId}
            options={departmentsOfCollege.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>
      )}
      <div>
        <span className={`mb-1.5 block text-xs font-semibold ${isDarkMode ? "text-[#d4d4d4]" : "text-gray-800"}`}>Email</span>
        <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={onLocalPartChange} accountType={accountType} isDarkMode={isDarkMode} />
      </div>
      <PasswordInput value={form.password} onChange={updateField("password")} placeholder="Password (at least 8 characters)" isDarkMode={isDarkMode} minLength={8} />
      {error && <div role="alert" className={`text-sm p-3 rounded-lg ${isDarkMode ? "text-red-300 bg-red-900/30" : "text-red-800 bg-red-100"}`}>{error}</div>}
      <button
        type="submit"
        disabled={busy || (needsDepartment && !orgOptions)}
        className="inline-flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
        {busy && <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />}
        {busy ? "Sending code…" : "Send verification code"}
      </button>
    </form>
    )}
    </SignupFormStage>
  );
}
