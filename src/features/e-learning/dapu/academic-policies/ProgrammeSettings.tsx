"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { programmeYearsPage } from "@/services/e-learning/academic-structure/programme-years.service";
import { Dropdown } from "@/components/dropdown";
import ConfirmationModal from "../components/ConfirmationModal";
import { field } from "../components/PageParts";

import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
type Page = Awaited<ReturnType<typeof programmeYearsPage>>;
export default function ProgrammeSettings({ initial }: { initial: Page }) {
  const can = useDapuAccess();
  const [data, setData] = useState(initial);
  const [search, setSearch] = useState(initial.search);
  const [page, setPage] = useState(initial.page);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Page["rows"][number] | null>(null);
  const [years, setYears] = useState("");
  const [pending, start] = useTransition();
  const last = useRef(`${initial.search}:${initial.page}:0`);
  useEffect(() => {
    const key = `${search}:${page}:${revision}`;
    if (key === last.current) { setLoading(false); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/e-learning/dapu/programmes?${new URLSearchParams({ search, page: String(page) })}`, { signal: controller.signal, cache: "no-store" });
        const value = await response.json();
        if (!response.ok) throw Error(value.error);
        if (!controller.signal.aborted) { setData(value); setError(""); last.current = key; }
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Programmes could not be loaded."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [page, revision, search]);
  return <section className="space-y-4" aria-labelledby="programme-settings"><h2 id="programme-settings" className="text-lg font-semibold">Programme Duration &amp; Academic Levels</h2><p className="text-sm text-gray-500">Existing programme durations determine supported levels. Changes preserve academic history and are checked against students, allocations and adviser assignments.</p>
    <label className="block max-w-md text-sm">Search programmes<input className={field} value={search} maxLength={100} placeholder="Programme name" onChange={e => { setSearch(e.target.value); setPage(1); }} /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error} <button type="button" className="underline" onClick={() => setRevision(n => n + 1)}>Retry</button></p>}
    <div className={`overflow-x-auto rounded-xl border border-gray-200 ${loading ? "opacity-50" : ""}`} aria-busy={loading}><table className="w-full min-w-[640px] text-left text-sm"><thead><tr>{["Programme", "Department", "Duration", "Levels", ""].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{data.rows.map(row => <tr key={row.id} className="border-t border-gray-100"><td className="p-3">{row.name}<span className="block text-xs text-gray-500">{row.code}</span></td><td className="p-3">{row.department.name}</td><td className="p-3">{row.durationYears} years</td><td className="p-3">{row.levels.join(", ")}</td><td className="p-3"><button type="button" disabled={loading || !can("MANAGE_CONFIGURATION")} className="text-blue-700 disabled:opacity-40" onClick={() => { setSelected(row); setYears(String(row.durationYears)); setError(""); }}>Edit</button></td></tr>)}</tbody></table>{!data.rows.length && <p className="p-5 text-sm text-gray-500">{search ? "No programmes match this search." : "Your institution has no programmes yet."}</p>}</div>
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span>{data.start}–{data.end} of {data.total} · Page {data.page} of {data.pages}</span><div className="flex gap-3"><button type="button" aria-label="Previous programme page" disabled={loading || data.page <= 1} onClick={() => setPage(data.page - 1)} className="rounded border p-2 disabled:opacity-40"><ChevronLeft size={16} /></button><button type="button" aria-label="Next programme page" disabled={loading || data.page >= data.pages} onClick={() => setPage(data.page + 1)} className="rounded border p-2 disabled:opacity-40"><ChevronRight size={16} /></button></div></div>
    <ConfirmationModal open={!!selected} title={`Update programme duration${selected ? ` · ${selected.name}` : ""}`} description="Changing duration changes the available academic levels. In-use levels and locked academic sessions are protected." confirmLabel="Save duration" pending={pending} error={error} onClose={() => { if (!pending) setSelected(null); }} onConfirm={() => start(async () => {
      try {
        const response = await fetch("/api/e-learning/dapu/programmes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ programmeId: selected?.id, years }) });
        const value = await response.json(); if (!response.ok) throw Error(value.error);
        setSelected(null); setRevision(n => n + 1);
      } catch (e) { setError(e instanceof Error ? e.message : "The programme could not be saved."); }
    })}><label className="block text-sm">Duration<Dropdown value={years} onChange={setYears} options={Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} year${i ? "s" : ""}` }))} /></label></ConfirmationModal>
  </section>;
}
