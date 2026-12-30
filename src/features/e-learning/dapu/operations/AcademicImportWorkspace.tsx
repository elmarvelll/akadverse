"use client";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { previewAcademicImport } from "@/services/e-learning/academic-operations/imports/service";
import { Dropdown } from "@/components/dropdown";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import ConfirmationModal from "../components/ConfirmationModal";
import AcademicImportGuide from "./AcademicImportGuide";
import styles from "./operations.module.css";
import { FileSpreadsheet } from "lucide-react";
import { primary } from "../components/PageParts";

export type ImportDestination = { sessionId: string; semesterId: string; session: string; semester: string; timeZone: string };
type Preview = Awaited<ReturnType<typeof previewAcademicImport>>;
const time = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

export default function AcademicImportWorkspace({ kind, target }: { kind: "TIMETABLE"; target: ImportDestination }) {
  const router = useRouter(), can = useDapuAccess(), fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null), [preview, setPreview] = useState<Preview | null>(null), [error, setError] = useState(""), [message, setMessage] = useState("");
  const [confirmedDestination, setConfirmedDestination] = useState(false), [confirmSynthetic, setConfirmSynthetic] = useState(false), [legacy, setLegacy] = useState(false);
  const [courseMappings, setCourseMappings] = useState<Record<string, string>>({}), [audienceMappings, setAudienceMappings] = useState<Record<string, string[]>>({}), [splits, setSplits] = useState<Record<string, number[]>>({});
  const [confirmation, setConfirmation] = useState(false), [level, setLevel] = useState(""), [programmeId, setProgrammeId] = useState(""), [page, setPage] = useState(1);
  const [pending, start] = useTransition();
  const fileId = useId();
  const editable = can("EDIT_OPERATIONS");
  const invalidate = () => { setPreview(null); setMessage(""); setError(""); setLevel(""); setProgrammeId(""); setPage(1); };
  const previewFile = () => start(async () => {
    if (!file) { setError("Choose a workbook first."); return; }
    setError(""); setMessage("");
    try {
      const fd = new FormData(); fd.set("file", file); fd.set("kind", kind); fd.set("sessionId", target.sessionId); fd.set("semesterId", target.semesterId);
      fd.set("options", JSON.stringify({ confirmedDestination, confirmSynthetic, legacy, mappings: { courses: courseMappings, audiences: audienceMappings }, splits }));
      const response = await fetch("/api/e-learning/dapu/imports", { method: "POST", body: fd }); const data = await response.json(); if (!response.ok) throw Error(data.error);
      setPreview(data); setLevel(""); setProgrammeId(""); setPage(1);
    } catch (e) { setPreview(null); setError(e instanceof Error ? e.message : "The workbook could not be previewed."); }
  });
  const downloadErrors = () => {
    const quote = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? "'" + value : value).replaceAll('"', '""')}"`;
    const csv = [["Severity", "Sheet / cell", "Raw value", "Action required"], ...(preview?.issues ?? []).map(i => [i.severity, i.source, i.raw, i.message]), ...(error ? [["ERROR", "Workbook", "", error]] : [])].map(row => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = `${kind.toLowerCase()}-validation.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  const { data, programmeOptions, levelOptions } = useMemo(() => {
    if (!preview) return { data: [], programmeOptions: [], levelOptions: [] };
    const allocations = new Map(preview.lookups.allocations.map(allocation => [allocation.id, allocation]));
    const programmes = new Map(preview.lookups.programmes.map(programme => [programme.id, programme.name]));
    const presentProgrammes = new Set<string>(), presentLevels = new Set<number>();
    const data = preview.proposal.meetings.map(meeting => {
      const audiences = meeting.audienceIds.flatMap(id => { const allocation = allocations.get(id); return allocation ? [allocation] : []; });
      const levels = [...new Set(audiences.map(audience => audience.level))];
      levels.forEach(value => presentLevels.add(value));
      audiences.forEach(audience => { if (audience.programmeId && programmes.has(audience.programmeId)) presentProgrammes.add(audience.programmeId); });
      return {
        key: meeting.source, audiences,
        cells: [meeting.day, `${time(meeting.startMinutes)}–${time(meeting.endMinutes)}`, meeting.code, meeting.venue,
          meeting.audienceIds.map(id => { const allocation = allocations.get(id); return allocation ? `${programmes.get(allocation.programmeId ?? "") ?? "Programme"} ${allocation.level}L` : id; }).join("; "),
          meeting.lecturerUserIds.length ? `${meeting.lecturerUserIds.length} assigned lecturer(s)` : "Not assigned", meeting.source],
      };
    });
    return {
      data,
      programmeOptions: [...presentProgrammes].map(value => ({ value, label: programmes.get(value)! })).sort((a, b) => a.label.localeCompare(b.label)),
      levelOptions: [...presentLevels].sort((a, b) => a - b).map(value => ({ value: String(value), label: `${value} Level` })),
    };
  }, [preview]);
  const filtered = useMemo(() => data.filter(row => !programmeId && !level || row.audiences.some(audience => (!programmeId || audience.programmeId === programmeId) && (!level || audience.level === Number(level)))), [data, programmeId, level]);
  const pages = Math.max(1, Math.ceil(filtered.length / 100)), currentPage = Math.min(page, pages);
  const errors = preview?.issues.filter(i => i.severity === "ERROR") ?? [];
  return <section className="space-y-4 rounded-xl border border-gray-200 p-5"><h2 className="text-lg font-semibold">Import institutional timetable</h2>
    <AcademicImportGuide target={target}>
    <p className="rounded-lg bg-gray-50 p-3 text-sm"><strong>{target.session} · {target.semester}</strong> · {target.timeZone}. This destination is rechecked on preview, confirmation and publication.</p>
    <a className="inline-block text-sm text-blue-700 underline" href={`/api/e-learning/dapu/imports?${new URLSearchParams({ template: "1", kind, session: target.sessionId, semester: target.semesterId })}`}>Download Excel template and embedded guide</a>
    <p className="text-sm text-gray-500">One weekday sheet per day: Building, Venue, then time intervals. Venue names are saved as entered, with no room registry or approval. Blank cells are free; BREAK TIME is not a class. No courses or staff are created automatically.</p>
    <div className="space-y-2 text-sm"><label className="flex gap-2"><input type="checkbox" checked={confirmedDestination} onChange={e => { setConfirmedDestination(e.target.checked); invalidate(); }} />I confirm the displayed academic session and semester.</label>{process.env.NODE_ENV !== "production" && <label className="flex gap-2"><input type="checkbox" checked={confirmSynthetic} onChange={e => { setConfirmSynthetic(e.target.checked); invalidate(); }} />This is synthetic test data for a local/development institution.</label>}{kind === "TIMETABLE" && <label className="flex gap-2"><input type="checkbox" checked={legacy} onChange={e => { setLegacy(e.target.checked); invalidate(); }} />Use explicit legacy day-heading mapping instead of weekday sheet names.</label>}</div>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4">
      <input ref={fileInput} id={fileId} aria-label="Academic import file" tabIndex={-1} type="file" accept={".xlsx"} disabled={pending || !editable} className="sr-only" onChange={e => { setFile(e.target.files?.[0] ?? null); setCourseMappings({}); setAudienceMappings({}); setSplits({}); invalidate(); }} />
      <button type="button" disabled={pending || !editable} aria-controls={fileId} className={styles.fileButton} onClick={() => fileInput.current?.click()}><FileSpreadsheet size={15} aria-hidden />Select existing file</button>
      <span className="min-w-0 break-all text-xs text-gray-500" aria-live="polite">{file?.name ?? ("No file selected · .xlsx")}</span>
    </div>
    <div className="flex flex-wrap gap-3"><button type="button" disabled={!file || pending || !editable} className={`${primary} disabled:opacity-50`} onClick={previewFile}>{pending ? "Validating workbook…" : preview ? "Revalidate mappings / splits" : "Preview workbook"}</button>{(file || preview) && <button type="button" disabled={pending} className="rounded border px-3 py-2 text-sm" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; invalidate(); }}>Cancel and discard preview</button>}</div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}{message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
    {(error || !!preview?.issues.length) && <button type="button" className="text-sm text-blue-700 underline" onClick={downloadErrors}>Download validation report</button>}
    {preview && <div className="space-y-4"><div className="flex flex-wrap gap-4 rounded-lg bg-gray-50 p-3 text-sm">{Object.entries(preview.counts).map(([label, count]) => <span key={label}>{count} {label}</span>)}<span>{errors.length} blocking errors · {preview.issues.length - errors.length} warnings</span></div>
      <details><summary className="cursor-pointer text-sm font-semibold">Validation issues ({preview.issues.length})</summary><ul className="max-h-72 space-y-2 overflow-auto py-3 text-xs">{preview.issues.map((item, index) => <li key={index} className={item.severity === "ERROR" ? "text-red-700" : "text-amber-800"}><strong>{item.source}</strong> · {item.raw} · {item.message}</li>)}</ul></details>
      <details><summary className="cursor-pointer text-sm font-semibold">Replacement comparison: {preview.diff.added.length} added · {preview.diff.removed.length} removed · {preview.diff.changed.length} changed</summary><div className="max-h-64 overflow-auto text-xs">{(["added", "removed", "changed"] as const).map(key => <div key={key}><strong className="capitalize">{key}</strong><pre className="whitespace-pre-wrap">{JSON.stringify(preview.diff[key], null, 2)}</pre></div>)}</div></details>
      {kind === "TIMETABLE" && <details><summary className="cursor-pointer text-sm font-semibold">Resolve course codes and audiences / split repeated meetings</summary><div className="max-h-96 space-y-4 overflow-auto py-3">{[...new Map(preview.sourceMeetings.filter(m => errors.some(i => i.source === m.source)).map(m => [m.code, m])).values()].map(m => <label key={m.code} className="block text-sm">Map {m.code} to an existing course<Dropdown search value={courseMappings[m.code] ?? ""} onChange={value => { setCourseMappings(old => ({ ...old, [m.code]: value })); setPreview(old => old ? { ...old, token: null } : old); }} options={preview.lookups.courses.map(c => ({ value: c.id, label: `${c.code} · ${c.title}` }))} /></label>)}
        {preview.sourceMeetings.filter(m => errors.some(i => i.source === m.source && /audience|occurs|allocation|parallel/i.test(i.message))).map(m => {
          const course = courseMappings[m.code] ?? preview.lookups.courses.find(c => c.code.replace(/\s/g, "").toUpperCase() === m.code)?.id;
          const allocations = preview.lookups.allocations.filter(a => a.courseId === course);
          return <fieldset key={m.source} className="space-y-2 rounded border p-3 text-xs"><legend>{m.code} · {m.source}</legend>{allocations.map(a => <label key={a.id} className="flex gap-2"><input type="checkbox" checked={audienceMappings[m.source]?.includes(a.id) ?? false} onChange={e => { setAudienceMappings(old => ({ ...old, [m.source]: e.target.checked ? [...(old[m.source] ?? []), a.id] : (old[m.source] ?? []).filter(id => id !== a.id) })); setPreview(old => old ? { ...old, token: null } : old); }} />{preview.lookups.programmes.find(p => p.id === a.programmeId)?.name} · {a.level} Level</label>)}</fieldset>;
        })}
        {preview.sourceMeetings.filter(m => !m.merged && (m.boundaries?.length ?? 0) > 1).map(m => <label key={m.source} className="block text-xs">Split {m.code} · {m.source} at a declared boundary<Dropdown value={splits[m.source]?.[0] ? String(splits[m.source][0]) : ""} onChange={value => { setSplits(old => ({ ...old, [m.source]: value ? [Number(value)] : [] })); setPreview(old => old ? { ...old, token: null } : old); }} options={[{ value: "", label: "Keep one meeting" }, ...m.boundaries!.slice(0, -1).map(point => ({ value: String(point), label: time(point) }))]} /></label>)}
      </div></details>}
      <div className="space-y-2">
        <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]" aria-label="Workbook preview filters">
          <label className="min-w-0 text-sm">Filter by level<Dropdown aria-label="Filter by level" value={level} onChange={value => { setLevel(value); setPage(1); }} options={[{ value: "", label: "All levels" }, ...levelOptions]} /></label>
          <label className="min-w-0 text-sm">Filter by programme<Dropdown aria-label="Filter by programme" search value={programmeId} onChange={value => { setProgrammeId(value); setPage(1); }} options={[{ value: "", label: "All programmes" }, ...programmeOptions]} /></label>
          <button type="button" className={styles.fileButton} disabled={!level && !programmeId} onClick={() => { setLevel(""); setProgrammeId(""); setPage(1); }}>Clear filters</button>
        </div>
        <p className="text-xs text-gray-500">Filters change the preview only. Confirming imports all meetings in the workbook.</p>
        {!filtered.length && <p role="status" className="text-sm text-gray-600">No meetings match the selected programme and level.</p>}
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-xs"><thead><tr>{["Day", "Time", "Code", "Venue", "Audience", "Lecturers", "Source"].map(h => <th className="p-2" key={h}>{h}</th>)}</tr></thead><tbody>{filtered.slice((currentPage - 1) * 100, currentPage * 100).map(row => <tr key={row.key} className="border-t">{row.cells.map((cell, index) => <td className="p-2" key={index}>{cell}</td>)}</tr>)}</tbody></table></div><div className="flex justify-between text-xs"><span>{filtered.length} matching rows · Page {currentPage} of {pages}</span><div className="space-x-3"><button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button><button disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Next</button></div></div>
      <button type="button" disabled={pending || !preview.token || !editable} className={`${primary} disabled:opacity-50`} onClick={() => { setError(""); setConfirmation(true); }}>Confirm import as draft</button>
    </div>}
    </AcademicImportGuide>
    <ConfirmationModal open={confirmation} title="Import this timetable as a draft?" description={`Create a timetable draft for ${target.session} · ${target.semester}? Publication is a separate action.`} confirmLabel="Yes, make it a draft" pending={pending} error={error} onClose={() => { if (!pending) setConfirmation(false); }} onConfirm={() => start(async () => {
      if (!preview?.token) return;
      try { const response = await fetch("/api/e-learning/dapu/imports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "confirm", ...target, token: preview.token, proposal: preview.proposal, artifactRevision: preview.artifactRevision, confirmSynthetic }) }); const result = await response.json(); if (!response.ok) throw Error(result.error); setMessage(result.message); setPreview(null); setFile(null); if (fileInput.current) fileInput.current.value = ""; setConfirmation(false); router.refresh(); } catch (e) { setError(e instanceof Error ? e.message : "The draft could not be confirmed."); }
    })}/>
  </section>;
}

export function PublishAcademicVersion({ kind, target, id, updatedAt, version, synthetic }: { kind: "TIMETABLE"; target: ImportDestination; id: string; updatedAt: string; version: number; synthetic: boolean }) {
  const router = useRouter(), can = useDapuAccess(); const [open, setOpen] = useState(false), [error, setError] = useState(""), [confirmed, setConfirmed] = useState(false); const [pending, start] = useTransition();
  return <><button type="button" disabled={!can("PUBLISH_OPERATIONS")} className={`${primary} disabled:opacity-50`} onClick={() => setOpen(true)}>Publish version {version}</button><ConfirmationModal open={open} title={`Publish ${kind.toLowerCase()} version ${version}?`} description={`${target.session} · ${target.semester}. The previous publication remains in history. This publication is checked against current semester and curriculum state.`} confirmLabel="Yes, publish timetable" pending={pending} error={error} onClose={() => { if (!pending) setOpen(false); }} onConfirm={() => start(async () => { try { const response = await fetch("/api/e-learning/dapu/imports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "publish", kind, ...target, id, updatedAt, confirmSynthetic: confirmed }) }); const result = await response.json(); if (!response.ok) throw Error(result.error); setOpen(false); router.refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Publication failed."); } })}>{synthetic && <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />Confirm synthetic data publication in this local/development institution only.</label>}</ConfirmationModal></>;
}
