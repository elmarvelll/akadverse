"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CheckCircle2, Download, FileSpreadsheet, Info } from "lucide-react";
import { courseTypeGuidance, importGuide, importGuideExample, importGuideText, type ImportGuideKind, type ImportReferences } from "./import-guides";

export default function ImportWorkspaceTabs({ kind, references, children }: { kind: ImportGuideKind; references?: ImportReferences; children: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const still = useReducedMotion();
  const guide = importGuide(kind);
  const tabs = [{ label: "Import", icon: FileSpreadsheet }, { label: "Guidelines", icon: BookOpen }];
  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : event.key === "ArrowRight" || event.key === "ArrowLeft" ? 1 - selected : null;
    if (next === null) return;
    event.preventDefault(); setSelected(next); buttons.current[next]?.focus();
  }
  function download() {
    const url = URL.createObjectURL(new Blob([importGuideText(kind, references)], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = guide.filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return <div className="space-y-5">
    <div role="tablist" aria-label={`${kind === "courses" ? "Course" : "Curriculum"} import tools`} className="flex w-fit max-w-full gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
      {tabs.map(({ label, icon: Icon }, index) => <motion.button key={label} ref={element => { buttons.current[index] = element; }} id={`${id}-tab-${index}`} type="button" role="tab" aria-selected={selected === index} aria-controls={`${id}-panel-${index}`} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={key} whileTap={still ? undefined : { scale: 0.98 }} className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${selected === index ? "text-blue-700" : "text-slate-500 hover:text-slate-800"}`}>
        {selected === index && <motion.span layoutId={`${id}-selection`} transition={{ duration: still ? 0 : 0.18 }} className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-slate-200/70" />}
        <Icon size={15} aria-hidden className="relative" /><span className="relative">{label}</span>
      </motion.button>)}
    </div>
    <motion.div id={`${id}-panel-0`} role="tabpanel" aria-labelledby={`${id}-tab-0`} hidden={selected !== 0} inert={selected !== 0} initial={false} animate={{ opacity: selected === 0 ? 1 : 0, y: selected === 0 ? 0 : 4 }} transition={{ duration: still ? 0 : 0.18 }} className="space-y-4">{children}</motion.div>
    <motion.div id={`${id}-panel-1`} role="tabpanel" aria-labelledby={`${id}-tab-1`} hidden={selected !== 1} inert={selected !== 1} initial={false} animate={{ opacity: selected === 1 ? 1 : 0, y: selected === 1 ? 0 : 4 }} transition={{ duration: still ? 0 : 0.18 }} className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-900">{guide.title}</h3><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">{guide.purpose}</p></div><motion.button tabIndex={0} type="button" onClick={download} whileHover={still ? undefined : { y: -1 }} whileTap={still ? undefined : { scale: 0.98 }} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"><Download size={15} aria-hidden />Download guide (.txt)</motion.button></div>
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-blue-950"><Info size={18} aria-hidden className="mt-0.5 shrink-0" /><p>Use CSV UTF-8 or .xlsx, up to <strong>512 KB</strong> and <strong>2,000 data rows</strong>. Keep the header order and use one populated worksheet. Enter plain text and numbers; avoid formulas, dates and hyperlinks.</p></div>
      {kind === "curriculum" && <section className="space-y-3" aria-label="Allowed course types"><h4 className="text-sm font-semibold text-slate-900">What should I write for course type?</h4><div className="grid gap-3 sm:grid-cols-3">{courseTypeGuidance.map(type => <div key={type.value} className="rounded-xl border border-slate-200 p-3"><code className="text-xs font-bold text-blue-700">{type.value}</code><p className="mt-2 text-xs leading-5 text-slate-600">{type.description}</p></div>)}</div></section>}
      <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[540px] text-left text-xs"><caption className="sr-only">Template columns and allowed values</caption><thead className="bg-slate-50 text-slate-600"><tr><th className="p-3 font-semibold">Column</th><th className="p-3 font-semibold">Required?</th><th className="p-3 font-semibold">What to enter</th></tr></thead><tbody className="divide-y divide-slate-100">{guide.columns.map(column => <tr key={column.name}><th scope="row" className="whitespace-nowrap p-3 font-mono font-medium text-slate-800">{column.name}</th><td className="p-3"><span className={`rounded-full px-2 py-1 text-[11px] font-medium ${column.required ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-500"}`}>{column.required ? "Required" : "Optional"}</span></td><td className="min-w-64 p-3 leading-5 text-slate-600">{column.description}</td></tr>)}</tbody></table></div>
      <ul className="grid gap-3 text-xs leading-5 text-slate-600 sm:grid-cols-2">{guide.rules.map(rule => <li key={rule} className="flex gap-2"><CheckCircle2 size={16} aria-hidden className="mt-0.5 shrink-0 text-blue-500" /><span>{rule}</span></li>)}</ul>
      <section className="rounded-xl bg-slate-50 p-4"><h4 className="text-sm font-semibold text-slate-900">Example row</h4><p className="mb-3 mt-1 text-xs leading-5 text-slate-500">Illustration only. Replace the example course with your actual course details before importing.</p><pre className="overflow-x-auto whitespace-pre text-xs leading-6 text-slate-700">{importGuideExample(kind, references)}</pre></section>
      <p className="text-xs leading-5 text-slate-500">Select your file in the Import tab, preview it, correct every reported error, then confirm. Preview saves nothing. Download the guide to share these rules and your institution&apos;s reference values with the person filling the template.</p>
    </motion.div>
  </div>;
}
