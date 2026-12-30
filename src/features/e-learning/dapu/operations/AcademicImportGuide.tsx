"use client";
import { useId, useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { BookOpen, FileSpreadsheet, Info } from "lucide-react";
import type { ImportDestination } from "./AcademicImportWorkspace";

export default function AcademicImportGuide({ target, children }: { target: ImportDestination; children: ReactNode }) {
  const [selected, setSelected] = useState(0), id = useId(), buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = ["Import", "Guidelines", "Metadata"];
  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : event.key === "ArrowRight" ? (selected + 1) % 3 : event.key === "ArrowLeft" ? (selected + 2) % 3 : null;
    if (next === null) return;
    event.preventDefault(); setSelected(next); buttons.current[next]?.focus();
  }
  return <div className="space-y-5">
    <div role="tablist" aria-label="Academic import tools" className="flex w-fit flex-wrap gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">{labels.map((label, index) => {
      const Icon = index === 0 ? FileSpreadsheet : index === 1 ? BookOpen : Info;
      return <button key={label} ref={el => { buttons.current[index] = el; }} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`} aria-selected={selected === index} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={key} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600 ${selected === index ? "bg-white shadow-sm" : ""}`}><Icon size={15} aria-hidden />{label}</button>;
    })}</div>
    {labels.map((label, index) => <div key={label} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={selected !== index} inert={selected !== index} className="space-y-4">
      {index === 0 ? children : index === 1 ? <>
        <h3 className="font-semibold">Timetable import guidelines</h3>
        <p className="text-sm text-gray-600">Download the Excel template for this semester. Preview validates the file without saving it. Resolve every blocking issue, confirm a draft, then publish separately after review.</p>
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600"><li>Use a worksheet for each scheduled day, Monday through Sunday. No separate teaching-day configuration is required.</li><li>Start with Building and Venue columns, followed by ordered 24-hour time intervals such as 08:00-09:00.</li><li>Enter CODE or CODE [PROGRAMME_CODE:100;OTHER_CODE:200]. Use existing course codes and curriculum allocations.</li><li>Blank cells are free; BREAK TIME is not a meeting. Adjacent repeated codes coalesce; use the preview to split separate meetings.</li><li>Resolve ambiguous audiences explicitly. Venue labels are free text and require no separate approval. Courses and staff are never created automatically.</li><li>Publication rechecks audiences, lecturer conflicts and the current curriculum. Earlier publications stay in history.</li></ul>
      </> : <><h3 className="font-semibold">Destination metadata</h3><dl className="grid gap-3 rounded-xl border border-gray-200 p-4 text-sm sm:grid-cols-2">{[["Session", target.session], ["Semester", target.semester], ["Time zone", target.timeZone], ["Format version", "1"]].map(([key, value]) => <div key={key}><dt className="text-xs text-gray-500">{key}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl><p className="text-sm text-gray-600">The downloaded workbook includes a Metadata sheet with the session, semester, time zone and semester start/end dates. Keep these aligned with this destination. If an older file has no metadata, explicitly confirm its destination in the Import tab. The server rechecks the academic period at preview, draft confirmation and publication.</p></>}
    </div>)}
  </div>;
}
