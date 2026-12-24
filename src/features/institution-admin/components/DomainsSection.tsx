"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Field, Notice, Section, inputClass, messageOf, primaryButton } from "./ui";

const roles = [
  { key: "student", label: "Students' email domain", example: "stu.cu.edu.ng" },
  { key: "faculty", label: "Lecturers' email domain", example: "cu.edu.ng" },
  { key: "dapu", label: "DAPU's email domain", example: "cu.edu.ng" },
] as const;

export default function DomainsSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const live = overview.institution.stage === "LIVE";
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(roles.map(({ key }) => [key, overview.domains[key] ?? ""])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setSaved("");
    try {
      await api.put("/institution-admin/domains", values);
      setSaved("Email domains saved.");
      await onSaved();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  return (
    <Section id="domains" title="Email domains" description={<>The part after @ in the school email each group signs up with. Your university&apos;s domains: <strong>{overview.institution.knownDomains.join(", ") || "none on record"}</strong>. Each one must be one of these or a subdomain, for example stu.cu.edu.ng. There&apos;s no HOD domain: HODs are lecturers appointed by DAPU.</>}>
      <form onSubmit={save} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-3">
          {roles.map(({ key, label, example }) => (
            <Field key={key} id={`domain-${key}`} label={label} hint={`For example ${example}`}>
              <input id={`domain-${key}`} aria-describedby={`domain-${key}-hint`} className={inputClass} inputMode="url" autoCapitalize="none" spellCheck={false} placeholder={example}
                value={values[key]} disabled={live || busy} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} />
            </Field>
          ))}
        </div>
        {live && <p className="text-sm text-gray-600">Your university is live, so only AkadVerse can change these. Contact us with the new domain.</p>}
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{saved}</Notice>
        {!live && <button type="submit" className={primaryButton} disabled={busy}>{busy ? "Saving…" : "Save email domains"}</button>}
      </form>
    </Section>
  );
}
