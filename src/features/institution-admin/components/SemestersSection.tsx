"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import { Notice, Section, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

export default function SemestersSection({ initial, onSaved }: { initial: string[]; onSaved: () => Promise<void> }) {
  const [names, setNames] = useState<string[]>(initial.length ? initial : ["", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setSaved("");
    try {
      await api.put("/institution-admin/semesters", { names: names.map((name) => name.trim()).filter(Boolean) });
      setSaved("Semester names saved.");
      await onSaved();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  return (
    <Section id="semesters" title="Semester names" description="What your university calls its semesters, in order. DAPU's new sessions use these names. For example Alpha and Omega, or First semester and Second semester.">
      <form onSubmit={save} className="space-y-3" noValidate>
        <ol className="space-y-2">
          {names.map((name, index) => (
            <li key={index} className="flex items-center gap-2">
              <label htmlFor={`semester-${index}`} className="w-24 shrink-0 text-sm text-gray-700">Semester {index + 1}</label>
              <input id={`semester-${index}`} className={inputClass} value={name} maxLength={40} placeholder={index === 0 ? "Alpha" : "Omega"}
                onChange={(event) => setNames((current) => current.map((item, i) => (i === index ? event.target.value : item)))} />
              {names.length > 1 && (
                <button type="button" className="shrink-0 text-sm text-gray-500 hover:text-red-600" aria-label={`Remove semester ${index + 1}`} onClick={() => setNames((current) => current.filter((_, i) => i !== index))}>Remove</button>
              )}
            </li>
          ))}
        </ol>
        {names.length < 4 && <button type="button" className={secondaryButton} onClick={() => setNames((current) => [...current, ""])}>Add a semester</button>}
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{saved}</Notice>
        <div><button type="submit" className={primaryButton} disabled={busy}>{busy ? "Saving…" : "Save semester names"}</button></div>
      </form>
    </Section>
  );
}
