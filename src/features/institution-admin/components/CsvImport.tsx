"use client";
import { useRef, useState } from "react";
import api from "@/lib/http/axios";
import type { ImportPlan } from "@/services/institutions/school-admin/structure-import.service";
import { Notice, messageOf, primaryButton, secondaryButton } from "./ui";

const MAX_BYTES = 1024 * 1024;
const changeLabel = { new: "New", updated: "Updated", unchanged: "No change" } as const;

export default function CsvImport({ onSaved }: { onSaved: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function choose(file: File | undefined) {
    setPlan(null); setError(""); setSaved("");
    if (!file) return;
    if (file.size > MAX_BYTES) { setError("The file is larger than 1 MB. Split it into smaller files."); return; }
    if (!/\.csv$/i.test(file.name)) { setError("Choose a .csv file. In Excel or Google Sheets, use File > Download > CSV."); return; }
    const text = await file.text();
    setCsv(text); setFileName(file.name);
    setBusy(true);
    try { setPlan((await api.post<ImportPlan>("/institution-admin/structure/import", { csv: text, save: false })).data); }
    catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  async function save() {
    setBusy(true); setError("");
    try {
      const { data } = await api.post<ImportPlan>("/institution-admin/structure/import", { csv, save: true });
      setSaved(`Saved: ${data.totals.new} new, ${data.totals.updated} updated, ${data.totals.unchanged} unchanged.`);
      setPlan(null); setCsv(""); setFileName("");
      if (input.current) input.current.value = "";
      await onSaved();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  return (
    <div className="rounded-xl border border-dashed border-gray-300 p-4">
      <p className="text-sm font-medium text-gray-800">Upload a CSV file</p>
      <p className="mt-1 text-sm text-gray-500">One row per programme, with these columns: college code, college, department code, department, programme code, programme.
        Uploading again updates names by code; it never makes duplicates and never deletes anything.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <a href="/api/institution-admin/structure/template" className={secondaryButton} download>Download the template</a>
        <label className={`${secondaryButton} cursor-pointer`}>
          {fileName ? `Change file (${fileName})` : "Choose CSV file"}
          <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => void choose(event.target.files?.[0])} />
        </label>
        {busy && <span role="status" className="text-sm text-gray-500">Checking…</span>}
      </div>
      <div className="mt-3 space-y-3">
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{saved}</Notice>
        {plan && (
          <div className="space-y-3">
            {plan.errors.length > 0 ? (
              <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <p className="font-medium">Nothing was saved. Fix {plan.errors.length === 1 ? "this error" : `these ${plan.errors.length} errors`} in the file and choose it again:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">{plan.errors.slice(0, 50).map((item, index) => <li key={index}>{item.line ? `Row ${item.line}: ` : ""}{item.message}</li>)}</ul>
                {plan.errors.length > 50 && <p className="mt-2">…and {plan.errors.length - 50} more.</p>}
              </div>
            ) : (
              <p className="text-sm text-gray-700">Preview: {plan.totals.new} new, {plan.totals.updated} updated, {plan.totals.unchanged} unchanged. Nothing is saved until you press Save.</p>
            )}
            <div className="max-h-72 overflow-auto rounded-lg border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-gray-50 text-xs text-gray-600"><tr><th className="px-3 py-2">Row</th><th className="px-3 py-2">Programme</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Change</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {plan.programmes.map((item) => (
                    <tr key={item.code}><td className="px-3 py-1.5 text-gray-500">{item.line}</td><td className="px-3 py-1.5">{item.code} · {item.name}</td><td className="px-3 py-1.5 text-gray-600">{item.departmentCode}</td><td className="px-3 py-1.5">{changeLabel[item.change]}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {plan.errors.length === 0 && <button type="button" className={primaryButton} disabled={busy} onClick={() => void save()}>{busy ? "Saving…" : "Save all rows"}</button>}
          </div>
        )}
      </div>
    </div>
  );
}
