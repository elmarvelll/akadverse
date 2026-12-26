// The request form on /onboard, once the email is confirmed: Institution details, Personal information, Document
// uploads. "Continue" saves the step on the server (POST /api/onboarding/save), so the form can be closed and finished
// later on any device; "Send request" on the last step saves the documents and submits everything.

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, ImageIcon, Upload } from "lucide-react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import { COUNTRY_OPTIONS, countryFlag, isCountryCode, isPhoneNumber } from "@/lib/countries";
import { Alert, TextInput } from "@/features/auth/shared/components/ui";
import { ArrowLeftIcon } from "@/features/auth/shared/components/icons";
import { PhoneInput } from "@/features/auth/onboard/components/PhoneInput";
import type { CheckState } from "@/features/auth/onboard/components/FieldCheck";
import { UniversitySearch } from "@/features/auth/onboard/components/UniversitySearch";
import { Row, STEP, STEPS, WizardFrame, scrollToTop, type Sidebar } from "@/features/auth/onboard/components/WizardFrame";
import { KIND_LABEL, acceptFor, fileProblem, messageOf, upload, type Kind, type RequestView, type University } from "@/features/auth/onboard/components/request";

const LAST = STEP.documents;

class UploadError extends Error {}
const problemIn = (err: unknown, fallback: string) => (err instanceof UploadError ? err.message : messageOf(err, fallback));

const COUNTRIES = COUNTRY_OPTIONS.map((country) => ({
  ...country, icon: <Image src={countryFlag(country.value)} alt="" width={20} height={14} unoptimized className="akv-flag" />,
}));

// What's still missing on a step, in the order it's shown. The server checks everything again.
type Answers = Pick<RequestView, "website" | "countryCode" | "address" | "city" | "state" | "firstName" | "lastName" | "jobTitle" | "phone" | "staffId" | "isPrivate"> & { university: boolean };
function missingOn(index: number, form: Answers, has: (kind: Kind) => boolean): string {
  if (index === STEP.institution) {
    if (!form.university) return "Choose your university from the list.";
    if (!form.website.trim()) return "Enter your university's website.";
    if (!isCountryCode(form.countryCode)) return "Choose a country.";
    if (form.address.trim().length < 3) return "Enter your university's address.";
    if (form.city.trim().length < 2) return "Enter your university's city.";
    if (form.state.trim().length < 2) return "Enter your university's state.";
  } else if (index === STEP.personal) {
    if (!form.firstName.trim()) return "Enter your first name.";
    if (!form.lastName.trim()) return "Enter your last name.";
    if (form.jobTitle.trim().length < 2) return "Enter your job title.";
    if (!form.staffId.trim()) return "Enter your staff ID number.";
    if (!isPhoneNumber(form.phone.trim())) return "Enter a phone number we can call, for example +234 803 123 4567.";
  } else if (index === STEP.documents) {
    if (!has("staffId")) return "Upload your staff ID card.";
    if (!has("letter")) return "Upload the official letter.";
    if (form.isPrivate && !has("nucLicence")) return "Upload the NUC licence.";
  }
  return "";
}
// A saved request opens at its first unfinished step; a rejected one at the start, to be read through and fixed.
function firstStep(request: RequestView) {
  if (request.status === "REJECTED") return STEP.institution;
  return [STEP.institution, STEP.personal].find((index) => missingOn(index, { ...request, university: !!request.directoryKey }, (kind) => request.documents[kind])) ?? STEP.documents;
}

export function RequestWizard({ initial, sidebar, onSent }: { initial: RequestView; sidebar: Sidebar; onSent: (view: RequestView) => void }) {
  const [step, setStep] = useState<number>(() => firstStep(initial));
  // The furthest step opened; a rejected request was complete, so all of its steps are open.
  const [reached, setReached] = useState<number>(initial.status === "REJECTED" ? LAST : step);
  const [form, setForm] = useState({
    firstName: initial.firstName, lastName: initial.lastName, jobTitle: initial.jobTitle, phone: initial.phone, staffId: initial.staffId, isPrivate: initial.isPrivate,
    website: initial.website, countryCode: initial.countryCode, address: initial.address, city: initial.city, state: initial.state,
  });
  const [university, setUniversity] = useState<University | null>(initial.directoryKey ? { key: initial.directoryKey, name: initial.universityName ?? "", website: null } : null);
  // Whether the chosen school is already on AkadVerse. A failed check shows nothing: saving checks again.
  const schoolKey = university?.key;
  const [checked, setChecked] = useState<{ key: string; state: CheckState; problem: string | null } | null>(null);
  const school = checked && checked.key === schoolKey ? checked : { state: schoolKey ? "checking" as const : "idle" as const, problem: null };
  useEffect(() => {
    if (!schoolKey) return;
    const controller = new AbortController();
    api.get<{ problem: string | null }>("/onboarding/check-school", { params: { key: schoolKey }, signal: controller.signal })
      .then(({ data }) => setChecked({ key: schoolKey, state: data.problem ? "problem" : "ok", problem: data.problem }))
      .catch(() => { if (!controller.signal.aborted) setChecked({ key: schoolKey, state: "idle", problem: null }); });
    return () => controller.abort();
  }, [schoolKey]);
  // Files already stored with the request, and files chosen since.
  const [saved, setSaved] = useState(initial.documents);
  const [files, setFiles] = useState<Partial<Record<Kind, File>>>({});
  const [fileErrors, setFileErrors] = useState<Partial<Record<Kind, string>>>({});
  const [logoPreview, setLogoPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => { if (logoPreview) URL.revokeObjectURL(logoPreview); }, [logoPreview]);

  const update = (values: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...values }));
  const field = (key: Exclude<keyof typeof form, "isPrivate">, id: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <TextInput id={id} value={form[key]} onChange={(event) => update({ [key]: event.target.value })} aria-required="true" {...props} />
  );
  const choose = (kind: Kind) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // so choosing the same file again still counts as a change
    if (!file) return;
    const problem = fileProblem(kind, file);
    setFileErrors((prev) => ({ ...prev, [kind]: problem }));
    if (problem) return;
    setFiles((prev) => ({ ...prev, [kind]: file }));
    if (kind === "logo") setLogoPreview(URL.createObjectURL(file));
  };

  const problemOn = (index: number) => (index === STEP.institution && school.problem) || missingOn(index, { ...form, university: !!university }, (kind) => !!files[kind] || saved[kind]);
  const fail = (message: string) => { setError(message); scrollToTop(); };
  const open = (index: number) => { setError(""); setStep(index); setReached((prev) => Math.max(prev, index)); };

  // Uploads chosen files and returns where they were stored, for the save that follows.
  const uploadFiles = async (kinds: Kind[]) => {
    const documents: Partial<Record<Kind, string>> = {};
    for (const kind of kinds) {
      const file = files[kind];
      if (!file) continue;
      const { data } = await api.post<{ uploadUrl: string; path: string }>("/onboarding/upload-url", { kind, mimeType: file.type, size: file.size });
      if (!await upload(data.uploadUrl, file)) throw new UploadError(`The ${KIND_LABEL[kind]} file didn't upload. Check your connection and try again.`);
      documents[kind] = data.path;
    }
    return documents;
  };
  const save = async (name: "institution" | "personal" | "documents", kinds: Kind[]) => {
    const { data } = await api.post<{ request: RequestView }>("/onboarding/save", { ...form, step: name, directoryKey: university?.key, documents: await uploadFiles(kinds) });
    setSaved(data.request.documents);
    // Stored now, so trying again doesn't upload them twice.
    setFiles((prev) => ({ ...prev, ...Object.fromEntries(kinds.map((kind) => [kind, undefined])) }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const problem = problemOn(step);
    if (problem) return fail(problem);
    if (step < LAST) {
      setBusy(true); setError("");
      try {
        if (step === STEP.institution) await save("institution", ["logo"]);
        else await save("personal", []);
        open(step + 1);
      } catch (err) { fail(problemIn(err, "We couldn't save this step. Please try again.")); }
      finally { setBusy(false); }
      return;
    }
    // An earlier step can have been emptied after it was passed.
    const unfinished = STEPS.findIndex((_, index) => problemOn(index));
    if (unfinished >= 0) { setStep(unfinished); return fail(problemOn(unfinished)); }
    setBusy(true); setError("");
    try {
      // A licence chosen and then switched off isn't sent. The logo is here in case it was changed after step 2.
      const chosen = (["logo", "staffId", "letter", ...(form.isPrivate ? ["nucLicence"] : [])] as Kind[]).filter((kind) => files[kind]);
      const logo = chosen.includes("logo");
      if (logo) await save("institution", ["logo"]);
      if (chosen.length > (logo ? 1 : 0)) await save("documents", chosen.filter((kind) => kind !== "logo"));
      const { data } = await api.post<{ request: RequestView }>("/onboarding/submit", { ...form, directoryKey: university?.key });
      scrollToTop();
      onSent(data.request);
    } catch (err) { fail(problemIn(err, "We couldn't send your request. Please try again.")); }
    finally { setBusy(false); }
  };

  const uploadButton = (kind: Kind) => (
    <label className="akv-btn akv-btn-secondary !h-10 !w-auto shrink-0 cursor-pointer !gap-2 !px-3.5 !text-[14px] lg:!h-9 lg:!text-[13px] focus-within:ring-2 focus-within:ring-[var(--akv-focus)]">
      <Upload size={16} aria-hidden="true" /> {files[kind] || saved[kind] ? "Replace" : "Upload"}
      <input id={`onboard-${kind}`} type="file" className="sr-only" aria-label={`Upload ${KIND_LABEL[kind]}`} aria-describedby={`onboard-${kind}-status`} accept={acceptFor(kind)} onChange={choose(kind)} />
    </label>
  );
  const fileStatus = (kind: Kind) => {
    const problem = fileErrors[kind];
    const text = problem || files[kind]?.name || (saved[kind] ? "Uploaded" : "");
    return <span id={`onboard-${kind}-status`} role="status" title={files[kind]?.name} className={`min-w-0 text-[13px] ${problem ? "text-[var(--akv-danger-ink)]" : "truncate text-[var(--akv-ink-2)]"}`}>{text}</span>;
  };
  const documentRow = (kind: Kind, note?: string) => (
    <Row label={KIND_LABEL[kind]} labelId={`onboard-${kind}-label`} note={note}>
      <div className="flex items-center justify-between gap-3 sm:justify-end">{fileStatus(kind)}{uploadButton(kind)}</div>
    </Row>
  );

  return (
    <WizardFrame
      step={step} sidebar={sidebar} busy={busy} sentBefore={initial.status === "REJECTED"} onSubmit={submit} onOpen={open}
      // The email stays confirmed for this request, so that step isn't opened again.
      canOpen={(index) => index !== STEP.email && index <= reached}
      isDone={(index) => index < reached && !problemOn(index)}
      submit={{ label: step === LAST ? "Send request" : "Continue", busyLabel: step === LAST ? "Sending…" : "Saving…", disabled: step === STEP.institution && !!school.problem }}
      alerts={<>
        {initial.status === "REJECTED" && initial.decisionReason && <Alert>Your last request wasn&apos;t approved: {initial.decisionReason} Fix this and send it again.</Alert>}
        {error && <Alert>{error}</Alert>}
      </>}
      below={step > STEP.institution && <button type="button" className="akv-text-btn mx-auto mt-5 inline-flex items-center gap-1" disabled={busy} onClick={() => open(step - 1)}><ArrowLeftIcon size={16} /> Back</button>}
    >
      {step === STEP.institution && <>
        <Row label="Logo" labelId="onboard-logo-label" optional>
          <div className="flex items-center justify-between gap-3">
            <span className="akv-logo-tile">
              {logoPreview
                // eslint-disable-next-line @next/next/no-img-element -- a file still on the person's device
                ? <img src={logoPreview} alt="Your logo" className="h-full w-full object-contain" />
                : saved.logo ? <Check size={24} aria-hidden="true" /> : <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" />}
            </span>
            {(fileErrors.logo || !logoPreview) && fileStatus("logo")}
            {uploadButton("logo")}
          </div>
        </Row>
        <Row label="School name" htmlFor={university ? undefined : "onboard-university"}><UniversitySearch value={university} state={school.state} problem={school.problem} onChange={setUniversity} /></Row>
        <Row label="Website" htmlFor="onboard-website">{field("website", "onboard-website", { type: "url", inputMode: "url", placeholder: "Website" })}</Row>
        <div className="akv-row !block">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span className="akv-row-label">Private university</span>
            <input type="checkbox" role="switch" className="akv-switch" checked={form.isPrivate} onChange={(event) => update({ isPrivate: event.target.checked })} />
          </label>
        </div>
        <h2 className="akv-row !block !pt-8 text-[15px] font-semibold">Address</h2>
        <Row label="Country" labelId="onboard-country-label">
          <Dropdown id="onboard-country" labelId="onboard-country-label" className="akv-dropdown akv-country" options={COUNTRIES} search placeholder="Country" value={form.countryCode} onChange={(countryCode) => update({ countryCode })} />
        </Row>
        <Row label="Address" htmlFor="onboard-address">{field("address", "onboard-address", { autoComplete: "street-address", placeholder: "Address" })}</Row>
        <Row label="City" htmlFor="onboard-city">{field("city", "onboard-city", { autoComplete: "address-level2", placeholder: "City" })}</Row>
        <Row label="State" htmlFor="onboard-state">{field("state", "onboard-state", { autoComplete: "address-level1", placeholder: "State" })}</Row>
      </>}
      {step === STEP.personal && <>
        <Row label="First name" htmlFor="onboard-first-name">{field("firstName", "onboard-first-name", { autoComplete: "given-name", placeholder: "First name" })}</Row>
        <Row label="Last name" htmlFor="onboard-last-name">{field("lastName", "onboard-last-name", { autoComplete: "family-name", placeholder: "Last name" })}</Row>
        <Row label="Job title" htmlFor="onboard-title">{field("jobTitle", "onboard-title", { autoComplete: "organization-title", placeholder: "Job title" })}</Row>
        <Row label="Staff ID number" htmlFor="onboard-staff-id">{field("staffId", "onboard-staff-id", { placeholder: "Staff ID number" })}</Row>
        <Row label="Phone number" htmlFor="onboard-phone"><PhoneInput id="onboard-phone" value={form.phone} defaultCountry={isCountryCode(form.countryCode) ? form.countryCode : "NG"} onChange={(phone) => update({ phone })} /></Row>
      </>}
      {step === STEP.documents && <>
        {documentRow("staffId")}
        {documentRow("letter", "On letterhead, naming you, signed by the Registrar or Vice-Chancellor.")}
        {form.isPrivate && documentRow("nucLicence")}
      </>}
    </WizardFrame>
  );
}
