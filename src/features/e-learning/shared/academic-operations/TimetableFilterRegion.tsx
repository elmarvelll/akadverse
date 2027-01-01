"use client";
import { useCallback, useEffect, useState, useTransition, type ReactNode } from "react";
import { Dropdown } from "@/components/dropdown";
import AcademicResultsLoading from "./AcademicResultsLoading";
import type { TimetableFilters } from "@/services/e-learning/academic-operations/published-timetable";
import { filterTimetable } from "./timetable-actions";
import { panel } from "./PageParts";

type Option = { value: string; label: string };
export default function TimetableFilterRegion({ initialResults, initialFilters, courseOptions, programmeOptions, levels }: { initialResults: ReactNode; initialFilters: TimetableFilters; courseOptions: Option[]; programmeOptions?: Option[]; levels: number[] }) {
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [result, setResult] = useState<{ initial: ReactNode; content: ReactNode } | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const update = useCallback((next: TimetableFilters) => {
    setError("");
    startTransition(async () => {
      try { setResult({ initial: initialResults, content: await filterTimetable(next) }); }
      catch { setError("Unable to update the timetable. Please try again."); }
    });
  }, [initialResults]);
  useEffect(() => {
    const refresh = () => { if (!document.hidden) update(appliedFilters); };
    const interval = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [appliedFilters, update]);
  const control = (name: "course" | "day" | "programme" | "level", label: string, options: Option[]) => <label className="text-sm">{label}<Dropdown aria-label={label} name={name} value={filters[name] ?? ""} onChange={value => setFilters(previous => ({ ...previous, [name]: value }))} options={options}/></label>;
  return <section aria-label="Timetable filters and results" aria-busy={pending} className="space-y-6">
    <form onSubmit={event => { event.preventDefault(); setAppliedFilters(filters); update(filters); }} onReset={event => { event.preventDefault(); setFilters({}); setAppliedFilters({}); update({}); }}>
      <fieldset disabled={pending} className={`${panel} grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
        {control("course", "Course", [{ value: "", label: "All courses" }, ...courseOptions])}
        {control("day", "Day", [{ value: "", label: "All days" }, ...["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(value => ({ value, label: value }))])}
        {programmeOptions && <>{control("programme", "Programme", [{ value: "", label: "All assigned programmes" }, ...programmeOptions])}{control("level", "Level", [{ value: "", label: "All assigned levels" }, ...levels.map(level => ({ value: String(level), label: String(level) }))])}</>}
        <div className="flex items-end gap-3"><button type="submit" className="rounded border px-3 py-2 text-sm">{pending ? "Updating…" : "Filter"}</button><button type="reset" className="text-sm text-blue-700">Reset filters</button></div>
      </fieldset>
    </form>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <div data-testid="timetable-results" className="relative" aria-busy={pending}>
      {pending && <AcademicResultsLoading kind="timetable"/>}
      <div hidden={pending}>{result && result.initial === initialResults ? result.content : initialResults}</div>
    </div>
  </section>;
}
