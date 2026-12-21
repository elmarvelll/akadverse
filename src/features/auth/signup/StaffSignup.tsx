// src/features/auth/signup/StaffSignup.tsx
//
// Faculty / HOD / DAPU sign-up: details -> emailed 6-digit OTP to that exact address -> account created -> signed in.
// Same verification as students (services/auth/signup-otp). Faculty and HOD also pick a College and Department (DAPU is
// university-wide). Choosing a role here never grants it — see src/services/auth/staff-signup/staff-role.ts.

import { clearInstitutionBrowserCache, clearRejectedSignupCache, getInstitutionSignupOptions, peekInstitutionSignupOptions } from "@/lib/cache/institutions/browser";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { PasswordInput } from "@/features/auth/shared/components/password-input";
import { EmailDomainInput } from "@/components/email-domain-input";
import { AuthSelect } from "@/components/auth-select";
import { Alert, Button, Field, TextInput } from "@/features/auth/shared/components/ui";
import { ArrowRightIcon, PinIcon, UserIcon } from "@/features/auth/shared/components/icons";
import { SignupOtpStep } from "@/features/auth/signup/SignupOtpStep";
import { SignupFormStage } from "@/features/auth/signup/SignupFormStage";
import { SignupFormLoading, SignupLoadError } from "@/features/auth/signup/SignupFormLoading";
import type { InstitutionSelection } from "@/features/auth/signup/InstitutionPicker";
import type { AccountTypeRole } from "@/lib/account-domains";
import type { SignupStep } from "@/features/auth/signup/types";

import { signupOAuthProviders } from "@/features/auth/signup/oauth-signup";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

export function StaffSignup({
  institution,
  localPart,
  onLocalPartChange,
  accountType,
  googleToken,
  microsoftToken,
  onStepChange,
}: {
  institution: InstitutionSelection;
  localPart: string;
  onLocalPartChange: (v: string) => void;
  accountType: Exclude<AccountTypeRole, "student">;
  googleToken?: string | null;
  microsoftToken?: string | null;
  onStepChange: (step: SignupStep) => void;
}) {
  const router = useRouter();
  const oauthToken = microsoftToken || googleToken;
  const oauthProvider = microsoftToken ? "microsoft" : "google";
  const oauth = signupOAuthProviders[oauthProvider];
  const [identity, setIdentity] = useState<{ email: string; firstName: string; lastName: string } | null>(null);
  const [identityError, setIdentityError] = useState("");
  const [form, setForm] = useState({ firstName: "", lastName: "", password: "", location: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<{ id: string; email: string; cooldown: number } | null>(null);

  // Faculty and HOD also choose a College and Department (dropdowns from the E-Learning database).
  const needsDepartment = institution.academicAvailable && (accountType === "faculty" || accountType === "hod");
  const [orgOptions, setOrgOptions] = useState<{ colleges: { id: string; code: string; name: string }[]; departments: { id: string; collegeId: string; name: string }[] } | null>(() => peekInstitutionSignupOptions(institution.id) ?? null);
  const [orgError, setOrgError] = useState("");
  const [orgAttempt, setOrgAttempt] = useState(0);
  const [collegeId, setCollegeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  useEffect(() => {
    if (!needsDepartment) return;
    let active = true;
    getInstitutionSignupOptions(institution.id)
      .then(data => { if (active) setOrgOptions({ colleges: data.colleges, departments: data.departments }); })
      .catch(() => { if (active) setOrgError("We couldn't load your college and department options. Please try again."); });
    return () => { active = false; };
  }, [needsDepartment, institution.id, orgAttempt]);
  useEffect(() => {
    if (!oauthToken) return;
    const controller = new AbortController();
    api.get(oauth.contextPath, { params: { token: oauthToken, institutionId: institution.id, role: accountType }, signal: controller.signal, timeout: 10000 })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setIdentity(data);
        setForm(current => ({ ...current, firstName: current.firstName || data.firstName, lastName: current.lastName || data.lastName }));
      })
      .catch(error => { if (!controller.signal.aborted) setIdentityError(messageOf(error, `Your ${oauth.name} sign-up link expired. Please continue with ${oauth.name} again.`)); });
    return () => controller.abort();
  }, [oauthToken, oauth.contextPath, oauth.name, institution.id, accountType]);
  const departmentsOfCollege = useMemo(() => orgOptions?.departments.filter((d) => d.collegeId === collegeId) ?? [], [orgOptions, collegeId]);

  const updateField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((current) => ({ ...current, [key]: e.target.value }));

  const sendDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { password, ...details } = form;
      const { data } = await api.post("/signup/staff/start", { ...details, institutionId: institution.id, accountType, ...(oauthToken ? { [oauth.tokenField]: oauthToken } : { localPart, password }), ...(needsDepartment ? { collegeId, departmentId } : {}) });
      setPending({ id: data.pendingId, email: data.email, cooldown: data.resendAfterSeconds });
      onStepChange("otp");
    } catch (err) {
      clearRejectedSignupCache(err, institution.id);
      setError(messageOf(err, "Couldn't start sign-up. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  // The account now exists: start a normal session.
  const afterVerified = async () => {
    if (!pending) return;
    if (oauthToken) { await signIn(oauth.providerId, { callbackUrl: "/" }); return; }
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

  if (oauthToken && identityError) return <Alert>{identityError}</Alert>;
  const loading = (needsDepartment && !orgOptions && !orgError) || (!!oauthToken && !identity);
  return (
    <SignupFormStage stage={loading ? "loading" : orgError ? "error" : "details"}>
    {loading ? <SignupFormLoading academicFields={needsDepartment ? 2 : 0} message={oauthToken && !identity ? `Checking your ${oauth.name} account…` : "Loading your college and department options…"} /> : orgError ? <SignupLoadError message={orgError} onRetry={() => { clearInstitutionBrowserCache(institution.id); setOrgError(""); setOrgAttempt(n => n + 1); }} /> : (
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
      {oauthToken ? (
        <Field label={`Email (verified by ${oauth.name})`}><div className="akv-chip !mt-0"><span className="min-w-0 break-all" data-testid="full-email">{identity?.email}</span></div></Field>
      ) : <>
      <Field label="Email" htmlFor="su-email">
        <EmailDomainInput domain={institution.domain} localPart={localPart} onLocalPartChange={onLocalPartChange} />
      </Field>
      <Field label="Password" htmlFor="su-password">
        <PasswordInput id="su-password" value={form.password} onChange={updateField("password")} placeholder="Create a password" />
      </Field>
      </>}
      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy || (needsDepartment && !orgOptions)} loading={busy} loadingText="Sending code…" className="!mt-6">
        Send verification code <ArrowRightIcon size={18} />
      </Button>
    </form>
    )}
    </SignupFormStage>
  );
}
