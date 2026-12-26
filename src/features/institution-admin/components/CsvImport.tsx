"use client";
import { useRef, useState } from "react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { ListImportPlan } from "@/services/institutions/school-admin/list-import";
import { Busy, Card, messageOf, primaryButton, secondaryButton } from "./ui";

const MAX_BYTES = 1024 * 1024;
const changeLabel = { new: "New", updated: "Updated", unchanged: "No change" } as const;

type Totals = Pick<ListImportPlan, "errors" | "totals">;

/** Upload a CSV: template, preview with what to fix, then save. `path` has /import and /template under it. */
export default function CsvImport<Plan extends Totals = ListImportPlan>({ path, description, columns, rowsOf, onSaved }: {
  path: string; description: string;
  /** The preview's columns, between Row and Change. */
  columns: string[]; rowsOf?: (plan: Plan) => ListImportPlan["rows"];
  onSaved: () => Promise<void> | void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);

  async function choose(file: File | undefined) {
    setPlan(null);
    if (!file) return;
    if (file.size > MAX_BYTES) { toast.error("This file is too large", { id: "csv", description: "It's over 1 MB. Split it into smaller files." }); return; }
    if (!/\.csv$/i.test(file.name)) { toast.error("This isn't a CSV file", { id: "csv", description: "In Excel or Google Sheets, use File > Download > CSV." }); return; }
    const text = await file.text();
    setCsv(text); setFileName(file.name);
    setBusy(true);
    try {
      const { data } = await api.post<Plan>(`/institution-admin/${path}/import`, { csv: text, save: false });
      setPlan(data);
      if (data.errors.length) toast.error("The file needs fixing", { id: "csv", description: `Nothing was saved. The page lists ${data.errors.length === 1 ? "what to fix" : `the ${data.errors.length} things to fix`}.` });
    }
    catch (err) { toast.error("File not checked", { id: "csv", description: messageOf(err) }); } finally { setBusy(false); }
  }

  async function save() {
    setBusy(true);
    try {
      const { data } = await api.post<Plan>(`/institution-admin/${path}/import`, { csv, save: true });
      toast.success("CSV file saved", { id: "csv", description: `${data.totals.new} new, ${data.totals.updated} updated, ${data.totals.unchanged} unchanged.` });
      setPlan(null); setCsv(""); setFileName("");
      if (input.current) input.current.value = "";
      await onSaved();
    } catch (err) { toast.error("CSV file not saved", { id: "csv", description: messageOf(err) }); } finally { setBusy(false); }
  }

  const rows = plan ? rowsOf?.(plan) ?? (plan as unknown as ListImportPlan).rows : [];
  const more = (plan as Partial<ListImportPlan> | null)?.more ?? 0;
  return (
    <Card id="csv" title="Upload a CSV file" description={description}
      side={(
        <div className="flex flex-wrap items-center gap-2.5">
          {busy && <span role="status" className="text-sm text-gray-500"><Busy>Checking…</Busy></span>}
          <a href={`/api/institution-admin/${path}/template`} className={secondaryButton} download>Download the template</a>
          <label className={`${primaryButton} max-w-full cursor-pointer truncate focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600`}>
            {fileName ? `Change file (${fileName})` : "Choose CSV file"}
            <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => void choose(event.target.files?.[0])} />
          </label>
        </div>
      )}>
      {plan && (
        <div className="space-y-3 py-5">
          {plan.errors.length > 0 ? (
            <div className="text-sm text-gray-700">
              <p className="font-semibold text-gray-900">What to fix in the file before you choose it again</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">{plan.errors.slice(0, 50).map((item, index) => <li key={index}>{item.line ? `Row ${item.line}: ` : ""}{item.message}</li>)}</ul>
              {plan.errors.length > 50 && <p className="mt-2">…and {plan.errors.length - 50} more.</p>}
            </div>
          ) : (
            <p className="text-sm text-gray-700">Preview: {plan.totals.new} new, {plan.totals.updated} updated, {plan.totals.unchanged} unchanged. Nothing is saved until you press Save.</p>
          )}
          {rows.length > 0 && (
            <div className="max-h-72 overflow-auto rounded-lg border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-gray-50 text-xs text-gray-600"><tr><th className="px-4 py-2.5">Row</th>{columns.map((column) => <th key={column} className="px-4 py-2.5">{column}</th>)}<th className="px-4 py-2.5">Change</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((item) => (
                    <tr key={item.line}><td className="px-4 py-2.5 text-gray-500">{item.line}</td>{item.cells.map((cell, index) => <td key={index} className={`px-4 py-2.5 ${index ? "text-gray-600" : ""}`}>{cell}</td>)}<td className="px-4 py-2.5">{changeLabel[item.change]}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {more > 0 && <p className="text-sm text-gray-500">…and {more} more.</p>}
          {plan.errors.length === 0 && <button type="button" className={primaryButton} disabled={busy} onClick={() => void save()}>{busy ? <Busy>Saving…</Busy> : "Save all rows"}</button>}
        </div>
      )}
    </Card>
  );
}
