"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Search, X } from "lucide-react";
import { Dropdown } from "@/components/dropdown";
import AllocationContext, { type ProgrammeOption } from "./AllocationContext";
import MutationForm from "./MutationForm";
import { field, primary } from "../components/PageParts";
import { AnimatedDisclosure, MotionSpinner } from "../components/MotionPrimitives";

type Course = { id: string; code: string; title: string; creditUnits: number };
type Results = { rows: Course[]; total: number; page: number };
type Query = { search: string; department: string; page: number; revision: number; delay: number };
const ease = [0.22, 1, 0.36, 1] as const;

export default function CoursePicker({ curriculumId, initial, initialSearch = "", initialDepartment = "", departments, programmes, semesters }: {
  curriculumId: string; initial: Results; initialSearch?: string; initialDepartment?: string;
  departments: { id: string; name: string }[]; programmes: ProgrammeOption[]; semesters: string[];
}) {
  const still = useReducedMotion();
  const [selected, setSelected] = useState<Course[]>([]);
  const [query, setQuery] = useState<Query>({ search: initialSearch, department: initialDepartment, page: initial.page, revision: 0, delay: 300 });
  const [results, setResults] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const revision = useRef(0);
  const active = useRef<AbortController | null>(null);

  function search(change: Partial<Pick<Query, "search" | "department" | "page">>, delay = 0) {
    active.current?.abort();
    const next = ++revision.current;
    setLoading(true); setError("");
    setQuery(previous => ({ ...previous, ...change, revision: next, delay }));
  }

  useEffect(() => {
    if (!query.revision) return;
    const controller = new AbortController();
    active.current = controller;
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ curriculumId, search: query.search, department: query.department, page: String(query.page) });
        const response = await fetch(`/api/e-learning/curriculum-courses?${params}`, { signal: controller.signal, cache: "no-store", headers: { Accept: "application/json" } });
        if (!response.headers.get("content-type")?.includes("application/json")) throw new Error("Your session may have expired. Sign in again to search courses.");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Courses could not be loaded. Try again.");
        if (!controller.signal.aborted && query.revision === revision.current) setResults(result as Results);
      } catch (e) {
        if (!controller.signal.aborted && query.revision === revision.current) setError(e instanceof Error ? e.message : "Courses could not be loaded. Try again.");
      } finally {
        if (!controller.signal.aborted && query.revision === revision.current) setLoading(false);
      }
    }, query.delay);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [curriculumId, query]);

  function toggle(course: Course) {
    setSelected(previous => previous.some(c => c.id === course.id) ? previous.filter(c => c.id !== course.id) : previous.length < 100 ? [...previous, course] : previous);
  }

  return <AnimatedDisclosure title="Select existing courses" defaultOpen className="space-y-5">
    <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Manual allocation</span>
    <p className="text-sm leading-6 text-gray-600">Build your selection across searches, departments and pages, then allocate the selected courses together.</p>
    <form onSubmit={event => { event.preventDefault(); search({ page: 1 }); }} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <label className="text-sm text-gray-700">Search available courses<input className={field} value={query.search} onChange={event => search({ search: event.target.value, page: 1 }, 300)} maxLength={100} placeholder="Course code or title" /></label>
      <label className="text-sm text-gray-700">Owning department<Dropdown value={query.department} onChange={department => search({ department, page: 1 })} search options={[{ value: "", label: "All owning departments" }, ...departments.map(d => ({ value: d.id, label: d.name }))]} /></label>
      <motion.button tabIndex={0} type="submit" aria-label="Search courses" aria-busy={loading} whileHover={still ? undefined : { y: -1 }} whileTap={still ? undefined : { scale: 0.98 }} className={`${primary} self-end`}>{loading ? <MotionSpinner label="Searching" /> : <Search size={16} aria-hidden />}Search courses</motion.button>
    </form>

    <MutationForm operation="allocate" curriculumId={curriculumId} label="Allocate selected courses" disabled={!selected.length} preserveValues onSuccess={() => setSelected([])}>
      {selected.map(course => <input key={course.id} type="hidden" name="courseIds" value={course.id} />)}
      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm font-medium text-blue-950">{selected.length} {selected.length === 1 ? "course" : "courses"} selected</p>{selected.length > 0 && <button type="button" onClick={() => setSelected([])} className="rounded text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600">Clear selection</button>}</div>
        <p className="mt-1 text-xs text-blue-800/80">Selections stay here when you change the search or department. Allocate up to 100 courses at once.</p>
        <motion.div layout={still ? false : "position"} className="flex flex-wrap gap-2">
          <AnimatePresence initial={false}>{selected.map(course => <motion.span key={course.id} layout={still ? false : "position"} initial={still ? false : { opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: still ? 1 : 0.95 }} transition={{ duration: 0.16, ease }} className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-200 bg-white py-1 pl-3 pr-1 text-xs text-blue-900" title={course.title}>
            <Check size={12} aria-hidden /><span className="truncate">{course.code}</span><motion.button tabIndex={0} type="button" whileTap={still ? undefined : { scale: 0.9 }} aria-label={`Remove ${course.code} from selection`} onClick={() => toggle(course)} className="rounded-full p-1 text-blue-600 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"><X size={13} aria-hidden /></motion.button>
          </motion.span>)}</AnimatePresence>
        </motion.div>
      </div>
      <div aria-busy={loading} aria-label="Available courses" className="relative min-h-28 overflow-hidden rounded-xl border border-slate-100">
        <motion.div animate={{ opacity: loading ? 0.4 : 1 }} transition={{ duration: still ? 0 : 0.15 }} className="max-h-80 space-y-2 overflow-y-auto p-2">
          {results.rows.length ? results.rows.map(course => {
            const checked = selected.some(c => c.id === course.id);
            return <motion.label key={course.id} initial={false} whileHover={still ? undefined : { x: 2 }} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${checked ? "border-blue-200 bg-blue-50/70" : "border-slate-100 bg-white"}`}>
              <input type="checkbox" checked={checked} onChange={() => toggle(course)} disabled={loading || (!checked && selected.length >= 100)} className="mt-1 accent-blue-600" /><span className="min-w-0"><strong className="text-gray-900">{course.code}</strong><span className="text-gray-600"> — {course.title}</span><span className="mt-1 block text-xs text-gray-500">{course.creditUnits} credit units</span></span>
            </motion.label>;
          }) : <p className="px-4 py-7 text-sm text-gray-500">No active courses match. Adjust the search or create a new course below. Your selection is preserved.</p>}
        </motion.div>
        <AnimatePresence>{loading && <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.15 }} className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]"><span role="status" className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm"><MotionSpinner label="Searching courses" />Searching courses…</span></motion.div>}</AnimatePresence>
      </div>
      {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}<button type="button" onClick={() => search({})} className="font-semibold underline">Retry search</button></div>}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500"><span>{results.total} active matching courses · Page {results.page}</span><div className="flex gap-3"><button type="button" disabled={loading || results.page <= 1} onClick={() => search({ page: results.page - 1 })} className="rounded px-2 py-1 font-medium text-blue-700 disabled:opacity-40">Previous courses</button><button type="button" disabled={loading || results.page * 20 >= results.total} onClick={() => search({ page: results.page + 1 })} className="rounded px-2 py-1 font-medium text-blue-700 disabled:opacity-40">Next courses</button></div></div>
      <div className="border-t border-slate-100 pt-4"><AllocationContext programmes={programmes} semesters={semesters} /></div>
    </MutationForm>
  </AnimatedDisclosure>;
}
