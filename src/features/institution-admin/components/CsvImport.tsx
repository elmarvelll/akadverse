"use client";
import { useRef, useState } from "react";
import { Check, FileSpreadsheet, X } from "lucide-react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { ListImportPlan } from "@/services/institutions/school-admin/list-import";
import { Busy, Card, messageOf, primaryButton, secondaryButton } from "./ui";

const MAX_BYTES = 1024 * 1024;
const changeLabel = { new: "New", updated: "Updated", unchanged: "No change" } as const;

// Long enough to see that the file was read; a small one is checked faster than the eye can follow.
const MIN_CHECK_MS = 450;
type Phase = "checking" | "ready" | "fix" | "failed" | "saving" | "saved";
const sizeOf = (bytes: number) => bytes < 1024 ? `${bytes} B` : `${Math.ceil(bytes / 1024)} KB`;

/** The chosen file, what is happening to it, and a moving bar under it while the server works. */
function FileRow({ name, size, phase, note, onRetry }: { name: string; size: number; phase: Phase; note: string; onRetry: () => void }) {
  const working = phase === "checking" || phase === "saving";
  const wrong = phase === "fix" || phase === "failed";
  const good = phase === "ready" || phase === "saved";
  const Badge = good ? Check : X;
  return (
    <div className="csv-rise relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50" data-phase={phase}>
      <div className="flex items-center gap-4 px-4 py-3.5">
        <span aria-hidden className="relative flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface text-gray-600">
          <FileSpreadsheet size={22} strokeWidth={1.75} className={working ? "csv-lift" : ""} />
          {!working && <span key={phase} className={`csv-pop absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full text-white ${good ? "bg-green-600" : "bg-red-600"}`}><Badge size={13} strokeWidth={3} /></span>}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900" title={name}>{name} <span className="font-normal text-gray-500">{sizeOf(size)}</span></p>
          <p role="status" className={`mt-0.5 text-sm ${wrong ? "text-red-700" : "text-gray-600"}`}>{note}</p>
        </div>
        {phase === "failed" && <button type="button" className={secondaryButton} onClick={onRetry}>Try again</button>}
      </div>
      {working && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-gray-200"><span className="csv-slide block h-full w-2/5 rounded-full bg-blue-600" /></span>}
    </div>
  );
}

/** Downloads the template, with a spinner until the browser has the file. */
function TemplateButton({ path }: { path: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    try {
      const { data, headers } = await api.get<string>(`/institution-admin/${path}/template`);
      const url = URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = /filename="([^"]+)"/.exec(String(headers["content-disposition"] ?? ""))?.[1] ?? "akadverse-template.csv";
      document.body.append(link);
      link.click();
      link.remove();
      // Safari reads the file a moment after the click.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      toast.error("Template not downloaded", { id: "csv-template", description: messageOf(err) });
    }
    setBusy(false);
  }
  return <button type="button" className={secondaryButton} disabled={busy} aria-busy={busy} onClick={() => void download()}>{busy ? <Busy>Downloading…</Busy> : "Download the template"}</button>;
}

type Totals = Pick<ListImportPlan, "errors" | "totals">;

/** Upload a CSV: template, preview with what to fix, then save. `path` has /import and /template under it. */
export default function CsvImport<Plan extends Totals = ListImportPlan>({ path, notes, columns, rowsOf, onSaved }: {
  path: string;
  /** What to know before uploading, one point each. */
  notes: string[];
  /** The preview's columns, before Change. */
  columns: string[]; rowsOf?: (plan: Plan) => ListImportPlan["rows"];
  onSaved: () => Promise<void> | void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState("");
  const [file, setFile] = useState<{ name: string; size: number; phase: Phase; note: string } | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const busy = file?.phase === "checking" || file?.phase === "saving";
  const now = (phase: Phase, note: string) => setFile((current) => current && { ...current, phase, note });

  async function choose(chosen: File | undefined) {
    // Emptied so that choosing the same file again, once it's fixed, counts as a change.
    if (input.current) input.current.value = "";
    if (!chosen) return;
    if (chosen.size > MAX_BYTES) { toast.error("This file is too large", { id: "csv", description: "It's over 1 MB. Split it into smaller files." }); return; }
    if (!/\.csv$/i.test(chosen.name)) { toast.error("This isn't a CSV file", { id: "csv", description: "In Excel or Google Sheets, use File > Download > CSV." }); return; }
    setPlan(null); setCsv("");
    setFile({ name: chosen.name, size: chosen.size, phase: "checking", note: "Checking every row…" });
    try {
      const text = await chosen.text();
      setCsv(text);
      await check(text);
    } catch { now("failed", "This file couldn't be read. Choose it again."); }
  }

  async function check(text: string) {
    toast.dismiss("csv");
    now("checking", "Checking every row…");
    try {
      const [{ data }] = await Promise.all([
        api.post<Plan>(`/institution-admin/${path}/import`, { csv: text, save: false }),
        new Promise((done) => setTimeout(done, MIN_CHECK_MS)),
      ]);
      setPlan(data);
      const wrong = data.errors.length;
      if (wrong) {
        now("fix", `${wrong} ${wrong === 1 ? "thing" : "things"} to fix. Nothing was saved.`);
        toast.error("The file needs fixing", { id: "csv", description: `Nothing was saved. The page lists ${wrong === 1 ? "what to fix" : `the ${wrong} things to fix`}.` });
      } else now("ready", "Checked. Look over the preview, then save.");
    } catch (err) {
      now("failed", "This file wasn't checked. Nothing was saved.");
      toast.error("File not checked", { id: "csv", description: messageOf(err) });
    }
  }

  async function save() {
    now("saving", "Saving every row…");
    try {
      const { data } = await api.post<Plan>(`/institution-admin/${path}/import`, { csv, save: true });
      const counts = `${data.totals.new} new, ${data.totals.updated} updated, ${data.totals.unchanged} unchanged.`;
      toast.success("CSV file saved", { id: "csv", description: counts });
      setPlan(null); setCsv("");
      now("saved", `Saved: ${counts}`);
    } catch (err) {
      now("ready", "Not saved. You can press Save again.");
      toast.error("CSV file not saved", { id: "csv", description: messageOf(err) });
      return;
    }
    await onSaved();
  }

  const rows = plan ? rowsOf?.(plan) ?? (plan as unknown as ListImportPlan).rows : [];
  const more = (plan as Partial<ListImportPlan> | null)?.more ?? 0;
  return (
    <Card id="csv" title="Upload a CSV file" description={<ul className="list-disc space-y-1 pl-5">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
      side={(
        <div className="flex flex-wrap items-center gap-2.5">
          <TemplateButton path={path} />
          <label className={`${primaryButton} ${busy ? "pointer-events-none opacity-60" : "cursor-pointer"} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600`}>
            {file ? "Choose another file" : "Choose CSV file"}
            <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" disabled={busy} onChange={(event) => void choose(event.target.files?.[0])} />
          </label>
        </div>
      )}>
      {/* Nothing at all until a file is chosen, or the card draws a line above an empty space. */}
      {file && <>
      <div className="py-5"><FileRow {...file} onRetry={() => { if (csv) void check(csv); else input.current?.click(); }} /></div>
      {plan && (
        <div className="csv-rise space-y-3 pb-5">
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
                <thead className="sticky top-0 bg-gray-50 text-xs text-gray-600"><tr>{columns.map((column) => <th key={column} className="px-4 py-2.5">{column}</th>)}<th className="px-4 py-2.5">Change</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((item) => (
                    <tr key={item.line}>{item.cells.map((cell, index) => <td key={index} className={`px-4 py-2.5 ${index ? "text-gray-600" : ""}`}>{cell}</td>)}<td className="px-4 py-2.5">{changeLabel[item.change]}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {more > 0 && <p className="text-sm text-gray-500">…and {more} more.</p>}
          {plan.errors.length === 0 && <button type="button" className={primaryButton} disabled={busy} onClick={() => void save()}>{file?.phase === "saving" ? <Busy>Saving…</Busy> : "Save all rows"}</button>}
        </div>
      )}
      </>}
    </Card>
  );
}
