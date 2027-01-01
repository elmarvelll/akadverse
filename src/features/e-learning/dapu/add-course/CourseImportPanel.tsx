"use client";

import { useId, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { courseImportAction } from "./actions";
import type { CourseImportPreview } from "@/services/e-learning/courses/course-import.service";
import { COURSE_TEMPLATE_NAME, EXCEL_CONTENT_TYPE } from "@/services/e-learning/courses/course-import-template";
import ConfirmationModal from "../components/ConfirmationModal";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import ImportWorkspaceTabs from "../components/ImportWorkspaceTabs";
import { primary } from "../components/PageParts";
import { AnimatedDisclosure, MotionSection, MotionSpinner } from "../components/MotionPrimitives";

export default function CourseImportPanel({ departments, programmes }: { departments: { code: string; name: string; college: string }[]; programmes: { code: string; name: string; durationYears?: number; departmentCode?: string }[] }) {
  const can = useDapuAccess();
  const [confirmation,setConfirmation]=useState(false);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const still = useReducedMotion();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CourseImportPreview>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [templateError, setTemplateError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [pending, start] = useTransition();
  const hover = still ? undefined : { y: -1 };
  const tap = still ? undefined : { scale: 0.98 };

  async function downloadTemplate() {
    setDownloading(true); setTemplateError("");
    try {
      const response = await fetch("/api/e-learning/courses/import-template", { cache: "no-store" });
      if (!response.ok || !response.headers.get("content-type")?.includes(EXCEL_CONTENT_TYPE)) throw new Error("The Excel template could not be downloaded. Try again, or sign in if your session expired.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a"); link.href = url; link.download = COURSE_TEMPLATE_NAME; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (e) { setTemplateError(e instanceof Error ? e.message : "The Excel template could not be downloaded."); }
    finally { setDownloading(false); }
  }

  function work(confirm: boolean) {
    if (!file) { setError("Select an Excel or CSV file."); return; }
    if (!can("MANAGE_CONFIGURATION")) return;
    const fd = new FormData();
    fd.set("file", file); fd.set("operation", confirm ? "confirm" : "preview");
    if (confirm) fd.set("confirmed", "yes");
    start(async () => {
      try {
        const state = await courseImportAction(fd);
        setError(state.error ?? ""); setMessage(state.message ?? ""); setPreview(state.preview);
        if (state.message) { setConfirmation(false); setFile(null); if (input.current) input.current.value = ""; }
      } catch { setError("The import could not finish. Preview the file again before confirming."); setPreview(undefined); }
    });
  }

  return <MotionSection label="Bulk course import" className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-semibold text-gray-900"><Upload size={18} aria-hidden className="text-blue-600" />Import courses</h2><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">Bulk upload</span></div>
    <ImportWorkspaceTabs kind="courses" references={{ departments, programmes }}>
    <p className="text-sm leading-6 text-gray-600">Download the Excel template, fill one row per course, then preview and confirm. Excel (.xlsx) and CSV are supported, up to 512 KB and 2,000 rows. Use owning department and programme codes when applicable. Both are optional; leave both blank for a shared course. When both are supplied, the programme must belong to that department.</p>
    <p className="text-xs text-gray-500">Matching existing courses are kept. Duplicate file rows, conflicting details and archived courses must be corrected first. This imports catalogue courses; allocate them separately in Curriculum Management.</p>
    <motion.button tabIndex={0} type="button" aria-label="Download Excel Template" aria-busy={downloading} disabled={downloading} onClick={downloadTemplate} whileHover={downloading ? undefined : hover} whileTap={tap} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50">{downloading ? <MotionSpinner label="Downloading Excel template" /> : <Download size={15} aria-hidden />}{downloading ? "Downloading…" : "Download Excel Template"}</motion.button>
    {templateError && <p role="alert" className="text-sm text-red-700">{templateError}</p>}
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
      <input ref={input} id={inputId} aria-label="Course import file" type="file" accept=".xlsx,.csv" disabled={pending} tabIndex={-1} className="sr-only" onChange={event => { setFile(event.target.files?.[0] ?? null); setPreview(undefined); setError(""); setMessage(""); }} />
      <motion.button tabIndex={0} type="button" disabled={pending} aria-controls={inputId} onClick={() => input.current?.click()} whileHover={pending ? undefined : hover} whileTap={tap} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50"><FileSpreadsheet size={15} aria-hidden />Select existing file</motion.button>
      <span className="min-w-0 break-all text-xs text-gray-500" aria-live="polite">{file?.name ?? "No file selected · .xlsx or CSV"}</span>
    </div>
    <motion.button tabIndex={0} type="button" aria-label={pending ? "Processing…" : "Preview import"} disabled={!file || pending || !can("MANAGE_CONFIGURATION")} onClick={() => work(false)} whileHover={!file || pending ? undefined : hover} whileTap={tap} className={primary}>{pending && <MotionSpinner label="Processing import" />}{pending ? "Processing…" : "Preview import"}</motion.button>
    {error && <p role="alert" className="whitespace-pre-line text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="text-sm text-green-700">{message}</p>}
    <AnimatePresence initial={false}>{preview && <motion.div key="preview" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.2 }} className="space-y-4">
      <p className="text-sm font-medium text-gray-800">{preview.rows.length} rows · {preview.newCourses} new courses · {preview.existingCourses} already in the catalogue</p>
      {preview.errors.length > 0 && <ul role="alert" className="max-h-64 list-disc space-y-1 overflow-auto rounded-lg bg-red-50 p-4 pl-8 text-sm text-red-700">{preview.errors.map((item, index) => <li key={index}>Row {item.line}: {item.message}</li>)}</ul>}
      <div className="max-h-80 overflow-auto rounded-xl border border-slate-100"><table className="min-w-[950px] w-full text-left text-xs"><caption className="sr-only">Course import preview, first 100 rows</caption><thead className="bg-slate-50"><tr>{["Row", "Course", "Credit units", "Owning department", "Owning programme", "Description", "Action"].map(title => <th key={title} className="p-3 font-medium text-slate-600">{title}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{preview.rows.slice(0, 100).map(row => <tr key={row.line}><td className="p-3">{row.line}</td><td className="p-3"><strong>{row.code}</strong><p className="mt-1 text-gray-500">{row.title}</p></td><td className="p-3">{row.creditUnits}</td><td className="p-3">{row.department || "No owning department"}</td><td className="p-3">{row.programme || "Shared across programmes"}</td><td className="max-w-72 p-3"><span className="line-clamp-3" title={row.description}>{row.description || "—"}</span></td><td className="p-3">{row.existingCourse ? "Keep existing" : "Create course"}</td></tr>)}</tbody></table></div>
      {preview.rows.length > 100 && <p className="text-xs text-gray-500">Showing the first 100 rows; all {preview.rows.length} rows were validated and will be processed.</p>}
      <motion.button tabIndex={0} type="button" aria-label="Confirm import" disabled={pending || preview.errors.length > 0 || !can("MANAGE_CONFIGURATION")} onClick={() => setConfirmation(true)} whileHover={pending || preview.errors.length ? undefined : hover} whileTap={tap} className={primary}>{pending && <MotionSpinner label="Importing courses" />}Confirm import</motion.button>
    </motion.div>}</AnimatePresence>
    <AnimatedDisclosure title="Owning programme reference codes"><p className="mb-3 text-xs text-gray-500">Use an existing programme code in the owning programme column, or leave it blank for a course shared across programmes.</p><ul className="grid gap-2 text-xs text-gray-600 sm:grid-cols-2">{programmes.map(programme => <li key={programme.code}><strong className="text-gray-900">{programme.code}</strong> — {programme.name}</li>)}</ul></AnimatedDisclosure>
    <AnimatedDisclosure title="Owning department reference codes"><p className="mb-3 text-xs text-gray-500">Use these codes in the owning department column. Leave it blank when there is no owning department.</p><ul className="grid gap-2 text-xs text-gray-600 sm:grid-cols-2">{departments.map(department => <li key={`${department.college}:${department.code}:${department.name}`}><strong className="text-gray-900">{department.code}</strong> — {department.name} ({department.college})</li>)}</ul></AnimatedDisclosure>
    </ImportWorkspaceTabs>
    <ConfirmationModal open={confirmation} title="Import reviewed courses?" description="Create the validated new catalogue courses. Matching existing courses are preserved without changes." confirmLabel="Import courses" pending={pending} error={error} onClose={()=>{if(!pending)setConfirmation(false);}} onConfirm={()=>work(true)}/>
  </MotionSection>;
}
