// src/features/auth/onboard/views/PageView.tsx
//
// "Onboard your school on AkadVerse" (/onboard, linked from the bottom of /signup). Roles plan, phase 3:
//   1. email -> POST /api/onboarding/start   (a code goes to the future admin's login email)
//   2. code  -> POST /api/onboarding/verify  (sets the requester cookie and returns the request)
//   3. form  -> POST /api/onboarding/upload-url per document (browser uploads to private storage),
//               then POST /api/onboarding/submit
//   4. status: being reviewed, approved, or rejected with the reason (the form opens again to fix and resend).
// Every rule is checked again on the server.

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { AuthHeading } from "@/features/auth/shared/components/AuthShell";
import { Alert, Button, Field, TextInput } from "@/features/auth/shared/components/ui";
import { ArrowLeftIcon, CheckIcon, MailIcon } from "@/features/auth/shared/components/icons";
import { OtpInput } from "@/features/auth/shared/components/otp-input";

type Status = "DRAFT" | "REQUESTED" | "REJECTED" | "APPROVED";
interface RequestView {
  status: Status; email: string; fullName: string; jobTitle: string; phone: string; staffId: string;
  directoryKey: string | null; universityName: string | null; isPrivate: boolean;
  documents: { letter: boolean; staffId: boolean; nucLicence: boolean }; decisionReason: string | null;
}
interface University { key: string; name: string; website: string | null }
type Kind = "letter" | "staffId" | "nucLicence";

const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];
const KIND_LABEL: Record<Kind, string> = { letter: "Official letter", staffId: "Staff ID card", nucLicence: "NUC licence" };

function upload(url: string, file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.send(file);
  });
}

export default function OnboardPage() {
  const [step, setStep] = useState<"loading" | "email" | "code" | "form" | "status">("loading");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [request, setRequest] = useState<RequestView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // A requester who already confirmed their email (cookie) goes straight to their request.
  useEffect(() => {
    api.get<{ request: RequestView | null }>("/onboarding").then(({ data }) => {
      if (data.request) { setRequest(data.request); setStep(data.request.status === "DRAFT" || data.request.status === "REJECTED" ? "form" : "status"); }
      else setStep("email");
    }).catch(() => setStep("email"));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setBusy(true); setError("");
    try {
      const { data } = await api.post("/onboarding/start", { email: email.trim().toLowerCase() });
      setCooldown(data.resendAfterSeconds ?? 60); setCode(""); setStep("code");
    } catch (err) { setError(messageOf(err, "We couldn't send a code. Please try again.")); }
    finally { setBusy(false); }
  };

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const { data } = await api.post<{ request: RequestView }>("/onboarding/verify", { email: email.trim().toLowerCase(), code });
      setRequest(data.request);
      setStep(data.request.status === "DRAFT" || data.request.status === "REJECTED" ? "form" : "status");
    } catch (err) { setError(messageOf(err, "That code didn't work. Please try again.")); }
    finally { setBusy(false); }
  };

  if (step === "loading") return <AuthHeading title="Onboard your school" subtitle="Loading…" />;

  if (step === "email") return (
    <>
      <AuthHeading title="Onboard your school on AkadVerse" subtitle="For your university's ICT department. We check every request by hand before anyone from your school can sign up." />
      <form onSubmit={sendCode} className="space-y-5" noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Your login email" htmlFor="onboard-email" hint="Use a personal or work email that isn't a university address, for example ada.obi@gmail.com. This becomes the admin account's login.">
          <TextInput id="onboard-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ada.obi@gmail.com" icon={<MailIcon size={18} />} />
        </Field>
        <Button type="submit" className="w-full" loading={busy} loadingText="Sending code…" disabled={!email.trim()}>Send me a code</Button>
        <p className="text-center text-sm"><Link href="/signup" className="akv-link">Back to sign up</Link></p>
      </form>
    </>
  );

  if (step === "code") return (
    <>
      <AuthHeading title="Enter the code" subtitle={<>We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.</>} />
      <form onSubmit={verify} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <OtpInput id="onboard-code" value={code} onChange={setCode} disabled={busy} />
        <Button type="submit" className="w-full" loading={busy} loadingText="Checking…" disabled={code.length !== 6}>Continue</Button>
        <div className="flex items-center justify-between text-sm">
          <button type="button" className="akv-link inline-flex items-center gap-1" onClick={() => { setStep("email"); setError(""); }}><ArrowLeftIcon size={16} /> Change email</button>
          <button type="button" className="akv-link" disabled={cooldown > 0 || busy} onClick={() => sendCode()}>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}</button>
        </div>
      </form>
    </>
  );

  if (step === "status" && request) return <RequestStatus request={request} />;
  return request ? <RequestForm initial={request} onSent={(view) => { setRequest(view); setStep("status"); }} /> : null;
}

function RequestStatus({ request }: { request: RequestView }) {
  if (request.status === "APPROVED") return (
    <>
      <AuthHeading title="Your request was approved" subtitle={<>We emailed <strong>{request.email}</strong> a link to set your password. It works once and expires in 48 hours.</>} />
      <Alert tone="success">Once your password is set, sign in to start your university&apos;s setup checklist.</Alert>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="akv-link">Go to sign in</Link></p>
    </>
  );
  return (
    <>
      <AuthHeading title="Request received" subtitle={<>Thank you. We&apos;re reviewing the request for <strong>{request.universityName}</strong>.</>} />
      <Alert tone="info">We check every request by hand, including a call to the number on your university&apos;s official website. We&apos;ll email <strong>{request.email}</strong> with the decision.</Alert>
    </>
  );
}

function RequestForm({ initial, onSent }: { initial: RequestView; onSent: (view: RequestView) => void }) {
  const [form, setForm] = useState({ fullName: initial.fullName, jobTitle: initial.jobTitle, phone: initial.phone, staffId: initial.staffId, isPrivate: initial.isPrivate });
  const [university, setUniversity] = useState<University | null>(initial.directoryKey ? { key: initial.directoryKey, name: initial.universityName ?? "", website: null } : null);
  const [files, setFiles] = useState<Partial<Record<Kind, File>>>({});
  const [fileErrors, setFileErrors] = useState<Partial<Record<Kind, string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [key]: key === "isPrivate" ? event.target.checked : event.target.value }));

  const choose = (kind: Kind) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const problem = !TYPES.includes(file.type) ? "Use a PDF, JPG or PNG file." : file.size > MAX_BYTES ? "This file is larger than 5 MB. Save a smaller copy and try again." : file.size === 0 ? "This file is empty." : "";
    setFileErrors((prev) => ({ ...prev, [kind]: problem }));
    setFiles((prev) => ({ ...prev, [kind]: problem ? undefined : file }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const documents: Partial<Record<Kind, string>> = {};
      for (const kind of Object.keys(files) as Kind[]) {
        const file = files[kind];
        if (!file) continue;
        const { data } = await api.post<{ uploadUrl: string; path: string }>("/onboarding/upload-url", { kind, mimeType: file.type, size: file.size });
        if (!await upload(data.uploadUrl, file)) throw new Error(`The ${KIND_LABEL[kind].toLowerCase()} didn't upload. Check your connection and try again.`);
        documents[kind] = data.path;
      }
      const { data } = await api.post<{ request: RequestView }>("/onboarding/submit", { ...form, directoryKey: university?.key, documents });
      onSent(data.request);
    } catch (err) { setError(err instanceof Error && !isAxiosError(err) ? err.message : messageOf(err, "We couldn't send your request. Please try again.")); }
    finally { setBusy(false); }
  };

  // One list, one row per document: what it is, then the chosen file (or what's needed), and a button to add or replace it.
  const documentRows: { kind: Kind; hint: string }[] = [
    { kind: "letter", hint: "On university letterhead, naming you, signed by the Registrar or Vice-Chancellor." },
    { kind: "staffId", hint: "A photo or scan of your card. We delete it after our decision." },
    ...(form.isPrivate ? [{ kind: "nucLicence" as const, hint: "Your university's licence from the NUC." }] : []),
  ];
  const sizeOf = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  return (
    <>
      <AuthHeading title="About you and your university" subtitle="All fields are required unless marked optional." />
      {initial.status === "REJECTED" && initial.decisionReason && (
        <div className="mb-5"><Alert>Your last request wasn&apos;t approved: {initial.decisionReason} Fix this below and send it again.</Alert></div>
      )}
      <form onSubmit={submit} className="space-y-5" noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Full name" htmlFor="onboard-name" hint="As it appears on the letter, for example Adaeze Okafor.">
          <TextInput id="onboard-name" autoComplete="name" value={form.fullName} onChange={set("fullName")} placeholder="Adaeze Okafor" />
        </Field>
        <Field label="Job title" htmlFor="onboard-title" hint="For example Director, ICT Centre.">
          <TextInput id="onboard-title" autoComplete="organization-title" value={form.jobTitle} onChange={set("jobTitle")} placeholder="Director, ICT Centre" />
        </Field>
        <Field label="Phone number" htmlFor="onboard-phone" hint="A number we can call to check the request, for example +234 803 123 4567.">
          <TextInput id="onboard-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="+234 803 123 4567" />
        </Field>
        <UniversitySearch value={university} onChange={setUniversity} />
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1" checked={form.isPrivate} onChange={set("isPrivate")} />
          <span>This is a private university <span className="block text-gray-500">Private universities also upload their NUC licence.</span></span>
        </label>
        <Field label="Staff ID number" htmlFor="onboard-staff-id" hint="The number on your university staff ID card, for example CU/ICT/0042.">
          <TextInput id="onboard-staff-id" value={form.staffId} onChange={set("staffId")} placeholder="CU/ICT/0042" />
        </Field>
        <fieldset>
          <legend className="akv-label">Documents</legend>
          <p className="akv-hint !mt-0 mb-2.5">PDF, JPG or PNG, up to 5 MB each. Stored privately: only the AkadVerse team can open them.</p>
          <ul className="divide-y divide-[var(--akv-line)] overflow-hidden rounded-[var(--akv-control-radius)] border border-[var(--akv-field-line)] bg-[var(--akv-field)]">
            {documentRows.map(({ kind, hint }) => {
              const file = files[kind];
              const problem = fileErrors[kind];
              const uploaded = initial.documents[kind] && !file;
              const done = !!file || uploaded;
              return (
                <li key={kind} className="flex items-center gap-3 px-4 py-3">
                  <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-[var(--akv-success-bg)] text-[var(--akv-success-ink)]" : "border border-dashed border-[var(--akv-field-line)]"}`}>
                    {done && <CheckIcon />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-[var(--akv-ink)]">{KIND_LABEL[kind]}</p>
                    <p id={`onboard-${kind}-status`} className={`mt-0.5 text-[12.5px] ${problem ? "text-[var(--akv-danger-ink)]" : "text-[var(--akv-ink-3)]"} ${file && !problem ? "truncate" : ""}`}>
                      {problem || (file ? `${file.name} · ${sizeOf(file.size)}` : uploaded ? "Already uploaded" : hint)}
                    </p>
                  </div>
                  <label className="akv-btn akv-btn-secondary !h-9 !w-auto shrink-0 cursor-pointer !px-3.5 !text-[13px] focus-within:ring-2 focus-within:ring-[var(--akv-focus)]">
                    {done ? "Replace" : "Add file"}
                    <input id={`onboard-${kind}`} type="file" className="sr-only" aria-label={`${done ? "Replace" : "Add"} ${KIND_LABEL[kind].toLowerCase()}`} aria-describedby={`onboard-${kind}-status`}
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={choose(kind)} />
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <Button type="submit" className="w-full" loading={busy} loadingText="Sending…">Send request</Button>
      </form>
    </>
  );
}

function UniversitySearch({ value, onChange }: { value: University | null; onChange: (value: University | null) => void }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; results: University[] }>({ query: "", results: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searching = !value && query.trim().length >= 2;
  // Results only for the text that's in the box now.
  const results = searching && found.query === query.trim() ? found.results : [];

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const { data } = await api.get<{ results: University[] }>("/onboarding/universities", { params: { q: query.trim() }, signal: controller.signal });
        setFound({ query: query.trim(), results: data.results });
      } catch (err) { if (!controller.signal.aborted) setError(messageOf(err, "The university list isn't available right now. Try again in a moment.")); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 250);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [query, searching]);

  if (value) return (
    <Field label="University" hint="From the list of Nigerian universities.">
      <div className="akv-control justify-between"><span className="inline-flex items-center gap-2 py-2"><CheckIcon size={16} /> {value.name}</span>
        <button type="button" className="akv-link px-2 text-sm" onClick={() => { onChange(null); setQuery(""); }}>Change</button></div>
    </Field>
  );
  return (
    <Field label="University" htmlFor="onboard-university" hint={error ? <span className="text-red-600">{error}</span> : "Type at least 2 letters of its name, for example Covenant. If it isn't listed, it can't join yet."}>
      <TextInput id="onboard-university" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search universities" autoComplete="off" aria-controls="onboard-university-results" />
      {(loading || results.length > 0) && (
        <ul id="onboard-university-results" className="mt-2 max-h-60 overflow-auto rounded-lg border border-gray-200 bg-white text-sm" aria-label="Matching universities">
          {loading && <li className="px-3 py-2 text-gray-500">Searching…</li>}
          {results.map((item) => (
            <li key={item.key}><button type="button" className="w-full px-3 py-2 text-left hover:bg-gray-50" onClick={() => onChange(item)}>{item.name}{item.website && <span className="block text-xs text-gray-500">{item.website}</span>}</button></li>
          ))}
        </ul>
      )}
    </Field>
  );
}
