"use client";

import { useMemo, useState, useTransition } from "react";
import ConfirmationModal from "../components/ConfirmationModal";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import { Dropdown } from "@/components/dropdown";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { EmptyState, field, panel, primary } from "../components/PageParts";

export type ManagedCourse = {
  id: string; code: string; title: string; creditUnits: number; departmentId: string | null;
  programmeId: string | null; programme: { id: string; code: string; name: string } | null;
  department: { name: string } | null; description: string | null; isActive: boolean; canDelete: boolean;
  references: Record<string, number>;
  curriculumCourses: { level: number; curriculum: { programme: { id: string; name: string; code: string } } }[];
};
type Action = (data: FormData) => Promise<void>;
const referenceLabels: Record<string, string> = { assignments: "Teaching assignments", registrationItems: "Course registrations", curriculumCourses: "Curriculum placements", learningResources: "Learning resources", syllabuses: "Syllabuses", results: "Results", timetableEntries: "Timetable entries", conversations: "Conversations", aiCalls: "AI activity", learningLessons: "Learning lessons" };

export function filterManagedCourses(courses: ManagedCourse[], filters: { search: string; department: string; programme: string; level: string; status: string }) {
  const search = filters.search.trim().toLowerCase();
  return courses.filter(course => {
    if (!`${course.code} ${course.title} ${course.description ?? ""}`.toLowerCase().includes(search)) return false;
    if (filters.department && course.departmentId !== filters.department) return false;
    if (filters.status !== "all" && (course.isActive ? "active" : "archived") !== filters.status) return false;
    // Programme and level must match the SAME placement, not unrelated placements on one course.
    if (filters.level && !course.curriculumCourses.some(placement => (!filters.programme || placement.curriculum.programme.id === filters.programme) && (!filters.level || placement.level === Number(filters.level)))) return false;
    if (filters.programme && !filters.level && course.programmeId !== filters.programme && !course.curriculumCourses.some(placement => placement.curriculum.programme.id === filters.programme)) return false;
    return true;
  });
}

export default function CourseManagementTable({ courses, departments, programmes, editAction, statusAction, deleteAction }: {
  courses: ManagedCourse[]; departments: { id: string; name: string }[]; programmes: { id: string; name: string; code: string }[];
  editAction: Action; statusAction: Action; deleteAction: Action;
}) {
  const can=useDapuAccess();
  const [confirmation,setConfirmation]=useState<{data:FormData;action:Action;label:string}|null>(null);
  const [pending,start]=useTransition();
  const [error,setError]=useState("");
  const capture=(event:React.FormEvent<HTMLFormElement>,action:Action,label:string)=>{event.preventDefault();if(!can("MANAGE_CONFIGURATION"))return;setError("");setConfirmation({data:new FormData(event.currentTarget),action,label});};
  const [filters, setFilters] = useState({ search: "", department: "", programme: "", level: "", status: "active" });
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const change = (key: keyof typeof filters, value: string) => { setFilters(current => ({ ...current, [key]: value })); setPage(1); };
  const matches = useMemo(() => filterManagedCourses(courses, filters), [courses, filters]);
  const pages = Math.max(1, Math.ceil(matches.length / 12));
  const currentPage = Math.min(page, pages);
  const selected = useMemo(() => courses.find(course => course.id === selectedId), [courses, selectedId]);
  const levels = useMemo(() => [...new Set(courses.flatMap(course => course.curriculumCourses.map(placement => placement.level)))].sort((a, b) => a - b), [courses]);
  return <div className="space-y-5">
    <section className={`${panel} space-y-5`}>
      <div><h2 className="font-semibold text-gray-900">Institution courses</h2><p className="mt-1 text-xs text-gray-500">{matches.length} matching courses · Active courses shown by default</p></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-xs text-gray-600">Search<input type="search" value={filters.search} onChange={event => change("search", event.target.value)} placeholder="Code, title or description" className={field} /></label>
        <label className="text-xs text-gray-600">Department<Dropdown aria-label="Course department filter" value={filters.department} onChange={value => change("department", value)} search options={[{ value: "", label: "All departments" }, ...departments.map(item => ({ value: item.id, label: item.name }))]} className="mt-1" /></label>
        <label className="text-xs text-gray-600">Programme<Dropdown aria-label="Course programme filter" value={filters.programme} onChange={value => change("programme", value)} search options={[{ value: "", label: "All programmes" }, ...programmes.map(item => ({ value: item.id, label: `${item.name} (${item.code})` }))]} className="mt-1" /></label>
        <label className="text-xs text-gray-600">Level<Dropdown aria-label="Course level filter" value={filters.level} onChange={value => change("level", value)} options={[{ value: "", label: "All levels" }, ...levels.map(level => ({ value: String(level), label: `${level} Level` }))]} className="mt-1" /></label>
        <label className="text-xs text-gray-600">Status<Dropdown aria-label="Course status filter" value={filters.status} onChange={value => change("status", value)} options={[{ value: "active", label: "Active" }, { value: "archived", label: "Archived" }, { value: "all", label: "All statuses" }]} className="mt-1" /></label>
      </div>
      <p className="text-xs text-gray-500">Programme filters include owning programmes and curriculum allocations. Level filters use curriculum allocations; choosing an owning programme does not allocate courses.</p>
      {matches.length ? <div className="overflow-x-auto"><table className="min-w-[1050px] w-full text-left text-sm"><thead className="border-y border-gray-200 bg-gray-50 text-xs text-gray-500"><tr>{["Course", "Units", "Department", "Owning programme", "Allocated programme / level", "Status", ""].map((heading, index) => <th key={index} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{matches.slice((currentPage - 1) * 12, currentPage * 12).map(course => <tr key={course.id}>
        <td className="max-w-sm px-3 py-4"><p className="font-semibold text-gray-900">{course.code}</p><p className="mt-1 text-gray-700">{course.title}</p>{course.description && <p className="mt-1 text-xs text-gray-500">{course.description}</p>}</td><td className="px-3 py-4 tabular-nums">{course.creditUnits}</td><td className="px-3 py-4 text-gray-600">{course.department?.name ?? "No owning department"}</td>
        <td className="px-3 py-4 text-xs text-gray-600">{course.programme ? `${course.programme.code} — ${course.programme.name}` : "Shared across programmes"}</td>
        <td className="px-3 py-4 text-xs text-gray-600">{course.curriculumCourses.length ? [...new Set(course.curriculumCourses.map(placement => `${placement.curriculum.programme.code} · ${placement.level}`))].join(", ") : "Not allocated"}</td>
        <td className="px-3 py-4"><span className={`rounded-full px-2 py-1 text-xs ${course.isActive ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-600"}`}>{course.isActive ? "Active" : "Archived"}</span></td>
        <td className="px-3 py-4"><button type="button" aria-label={`Manage ${course.code}`} onClick={() => { setSelectedId(course.id); requestAnimationFrame(() => document.getElementById("course-editor")?.scrollIntoView({ behavior: "smooth", block: "start" })); }} className="font-semibold text-blue-700 hover:underline">Manage</button></td>
      </tr>)}</tbody></table></div> : <EmptyState title="No matching courses" description="Try different filters, select Archived to see archived courses, or add a course below." />}
      <div className="flex items-center justify-between gap-3 text-xs text-gray-500"><span>Page {currentPage} of {pages}</span><div className="flex gap-2"><button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button></div></div>
    </section>
    {selected && <section id="course-editor" className={`${panel} scroll-mt-20 space-y-5`} aria-label={`Manage ${selected.code}`}>
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-gray-900">Manage {selected.code}</h2><button type="button" onClick={() => setSelectedId(null)} className="text-sm text-gray-500">Close editor</button></div>
      <form key={selected.id} onSubmit={event=>capture(event,editAction,"Save course changes")} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="courseId" value={selected.id} />
        <label className="text-xs font-semibold text-gray-700">Course code<input name="code" required maxLength={40} defaultValue={selected.code} className={field} /></label>
        <label className="text-xs font-semibold text-gray-700">Course title<input name="title" required maxLength={300} defaultValue={selected.title} className={field} /></label>
        <label className="text-xs font-semibold text-gray-700">Credit units<input name="creditUnits" type="number" required min={0} max={30} defaultValue={selected.creditUnits} className={field} /></label>
        <label className="text-xs font-semibold text-gray-700">Owning department<Dropdown name="departmentId" defaultValue={selected.departmentId ?? ""} options={[{ value: "", label: "Shared course" }, ...departments.map(item => ({ value: item.id, label: item.name }))]} search className="mt-1" /></label>
        <label className="text-xs font-semibold text-gray-700">Owning programme (optional)<Dropdown aria-label="Edit owning programme" name="programmeId" defaultValue={selected.programmeId ?? ""} options={[{ value: "", label: "Shared across programmes" }, ...programmes.map(item => ({ value: item.id, label: `${item.code} — ${item.name}` }))]} search className="mt-1" /></label>
        <p className="text-xs text-gray-500">Department and programme are optional. When both are set, the programme must belong to that department.</p>
        <label className="text-xs font-semibold text-gray-700 sm:col-span-2">Description<textarea name="description" rows={3} defaultValue={selected.description ?? ""} className={field} /></label>
        <div className="sm:col-span-2"><SubmitButton pendingLabel="Saving…" className={primary}>Save course changes</SubmitButton><p className="mt-2 text-xs text-gray-500">Editing the course does not rewrite saved curriculum allocations or historical registrations.</p></div>
      </form>
      <div className="space-y-3 border-t border-gray-100 pt-5"><h3 className="text-sm font-semibold text-gray-900">Linked academic records</h3><p className="text-sm text-gray-600">{selected.canDelete ? "No linked records. This course may be permanently deleted." : "This course is in use. Archive it to preserve its assignments, registrations and other linked records."}</p>
        <ul className="flex flex-wrap gap-2">{Object.entries(selected.references).filter(([, count]) => count > 0).map(([name, count]) => <li key={name} className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">{referenceLabels[name] ?? name}: {count}</li>)}</ul>
        <div className="flex flex-wrap gap-3"><form onSubmit={event=>capture(event,statusAction,selected.isActive?"Archive course":"Restore course")}><input type="hidden" name="courseId" value={selected.id} /><input type="hidden" name="status" value={selected.isActive ? "archive" : "restore"} /><SubmitButton className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800" pendingLabel="Updating…">{selected.isActive ? "Archive course" : "Restore course"}</SubmitButton></form>
          {selected.canDelete && <form onSubmit={event=>capture(event,deleteAction,"Delete unused course")}><input type="hidden" name="courseId" value={selected.id} /><SubmitButton className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700" pendingLabel="Deleting…">Delete unused course</SubmitButton></form>}
        </div>
      </div>
    </section>}
  <ConfirmationModal open={!!confirmation} title={confirmation?.label??"Confirm course change"} description="Review the selected course and consequence before confirming. Deletion is permanent and is allowed only for unused courses; historical linked records are preserved." confirmLabel={confirmation?.label} pending={pending} error={error} destructive={confirmation?.label==="Delete unused course"} onClose={()=>{if(!pending)setConfirmation(null);}} onConfirm={()=>{if(confirmation)start(async()=>{try{await confirmation.action(confirmation.data);setConfirmation(null);}catch(e){if(e instanceof Error&&e.message.includes("NEXT_REDIRECT"))throw e;setError("The course could not be updated. Review its current state and try again.");}});}}/>
  </div>;
}
