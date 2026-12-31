"use client";

import { useId, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, FileSpreadsheet } from "lucide-react";
import { curriculumImportAction } from "./actions";
import type { ImportPreview } from "@/services/e-learning/courses/curriculum-import.service";
import { courseTypeLabel } from "@/services/e-learning/courses/curriculum-course-types";
import { IMPORT_TEMPLATE } from "@/services/e-learning/courses/curriculum-import-template";
import ImportWorkspaceTabs from "../components/ImportWorkspaceTabs";
import type { ImportReferences } from "../components/import-guides";
import { primary } from "../components/PageParts";
import { AnimatedDisclosure, MotionSpinner } from "../components/MotionPrimitives";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import ConfirmationModal from "../components/ConfirmationModal";

export default function ImportPanel({ curriculumId, references }: { curriculumId: string; references?: ImportReferences }) {
  const can=useDapuAccess();
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const still = useReducedMotion();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | undefined>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  function work(confirm: boolean) {
    if (!file) { setError("Choose a CSV or Excel file."); return; }
    const fd = new FormData();
    fd.set("file", file); fd.set("curriculumId", curriculumId); fd.set("operation", confirm ? "confirm" : "preview");
    if (confirm) fd.set("confirmed", "yes");
    start(async () => {
      try {
        const state = await curriculumImportAction(fd);
        setError(state.error ?? ""); setMessage(state.message ?? ""); setPreview(state.preview);
        if (state.message) { setConfirming(false); setFile(null); if (input.current) input.current.value = ""; }
      } catch { setError("The import could not finish. Retry preview before confirming."); setPreview(undefined); }
    });
  }
  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([IMPORT_TEMPLATE], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "curriculum-allocations.csv"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  const hover = still ? undefined : { y: -1 };
  const tap = still ? undefined : { scale: 0.98 };
  return <AnimatedDisclosure title="Import Course Allocations" defaultOpen className="space-y-4">
    <ImportWorkspaceTabs kind="curriculum" references={references}>
    <p className="text-sm text-gray-600">CSV or Excel (.xlsx), up to 512 KB and 2,000 rows. Use full programme names from your institution, department codes, exact configured semester names, and COMPULSORY, ELECTIVE or OPTIONAL. Leave owning department blank for shared courses. Preview saves nothing.</p>
    <div className="flex flex-wrap items-center gap-3">
      <motion.button tabIndex={0} type="button" onClick={downloadTemplate} whileHover={hover} whileTap={tap} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus-visible:outline-2 focus-visible:outline-blue-600"><Download size={15} aria-hidden />Download CSV Template</motion.button>
      <span className="text-xs text-gray-500">The template also opens in Excel. Enter the full programme name in the programme name column.</span>
    </div>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
      <input ref={input} id={inputId} aria-label="Curriculum allocations file" type="file" accept=".csv,.xlsx" disabled={pending} tabIndex={-1} className="sr-only" onChange={e => { setFile(e.target.files?.[0] ?? null); setPreview(undefined); setError(""); setMessage(""); }} />
      <motion.button tabIndex={0} type="button" disabled={pending} aria-controls={inputId} onClick={() => input.current?.click()} whileHover={pending ? undefined : hover} whileTap={tap} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50"><FileSpreadsheet size={15} aria-hidden />Select existing file</motion.button>
      <span className="min-w-0 break-all text-xs text-gray-500" aria-live="polite">{file ? file.name : "No file selected · CSV or .xlsx"}</span>
    </div>
    <motion.button tabIndex={0} type="button" disabled={!file || pending || !can("MANAGE_CONFIGURATION")} onClick={() => work(false)} whileHover={!file || pending ? undefined : hover} whileTap={tap} className={`${primary} disabled:opacity-50`}>{pending && <MotionSpinner label="Processing import" />}{pending ? "Processing…" : "Preview import"}</motion.button>
    {error && <p role="alert" className="whitespace-pre-line text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="text-sm text-green-700">{message}</p>}
    <AnimatePresence initial={false}>{preview && <motion.div key="preview" initial={still ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.2 }} className="space-y-3">
      <p className="text-sm">{preview.rows.length} allocations · {preview.existingCourses} existing courses · {preview.newCourses} new courses</p>
      {preview.errors.length > 0 && <ul role="alert" className="max-h-64 list-disc overflow-auto pl-5 text-sm text-red-700">{preview.errors.map((e, index) => <li key={index}>Row {e.line}: {e.message}</li>)}</ul>}
      <div className="max-h-80 overflow-auto"><table className="min-w-[750px] w-full text-left text-xs"><caption className="sr-only">Import preview, first 100 rows</caption><thead><tr>{["Row", "Code / title", "Units", "Department", "Programme name", "Level", "Semester", "Type", "Course"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{preview.rows.slice(0, 100).map(r => <tr key={r.line} className="border-t border-gray-100"><td className="p-2">{r.line}</td><td className="p-2">{r.code} / {r.title}</td><td className="p-2">{r.creditUnits}</td><td className="p-2">{r.department || "Shared"}</td><td className="p-2">{r.programme}</td><td className="p-2">{r.level}</td><td className="p-2">{r.semester}</td><td className="p-2">{courseTypeLabel(r.courseType)}</td><td className="p-2">{r.existingCourse ? "Reuse" : "Create"}</td></tr>)}</tbody></table></div>
      {preview.rows.length > 100 && <p className="text-xs text-gray-500">Showing the first 100 rows; all {preview.rows.length} rows were validated and will be imported on confirmation.</p>}
      <motion.button tabIndex={0} type="button" disabled={pending || preview.errors.length > 0 || !can("MANAGE_CONFIGURATION")} onClick={() => setConfirming(true)} whileHover={pending || preview.errors.length ? undefined : hover} whileTap={tap} className={`${primary} disabled:opacity-50`}>{pending && <MotionSpinner label="Importing" />}Confirm import</motion.button>
    </motion.div>}</AnimatePresence>
    <ConfirmationModal open={confirming} title="Import curriculum allocations" description="Import the validated allocations and create the listed new courses? Existing academic records are preserved." confirmLabel="Confirm import" pending={pending} error={error} onClose={() => { if (!pending) setConfirming(false); }} onConfirm={() => work(true)} />
    </ImportWorkspaceTabs>
  </AnimatedDisclosure>;
}
