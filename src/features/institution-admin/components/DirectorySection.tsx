"use client";
// The students and the staff of the university: upload the university's own list, see who on it has signed up, and search.
// Which people are shown is in the address (?show=waiting, ?role=dapu), so the overview's cards can open it already chosen.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, Search, Trash2, Users } from "lucide-react";
import { GraduationCapIcon } from "@/components/graduation-cap-icon";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import type { DirectoryPerson, PeopleGroup, PeoplePage } from "@/services/institutions/school-admin/directory.service";
import CsvImport from "./CsvImport";
import { RowBones } from "./Skeletons";
import DeletePerson from "./DeletePerson";
import DapuDialog from "./DapuDialog";
import { PAGE_HREF } from "./pages";
import { Card, Empty, Initials, LoadFailed, Page, Pager, focusRing, inputClass, loadFailed, roundButton } from "./ui";

type Group = PeopleGroup | "student-list" | "student-waiting" | "staff-list" | "staff-waiting";
interface View { group: Group; label: string; search: string; one: string; many: string; empty: string }
interface Column { heading: string; value: (person: DirectoryPerson) => string | null }

const UPLOAD = "Upload your list above to add them.";
const WAITING = "Everyone on your list has signed up, or the list is still empty.";
// The first view of each page is the one it opens with: the list, so people just uploaded are there on every visit.
const VIEWS: Record<"students" | "staff", View[]> = {
  students: [
    { group: "student-list", label: "Student list", search: "", one: "student", many: "students", empty: UPLOAD },
    { group: "student-waiting", label: "Not signed up yet", search: "?show=waiting", one: "student", many: "students", empty: WAITING },
    { group: "students", label: "Signed up", search: "?show=joined", one: "student", many: "students", empty: "Students appear here once they sign up." },
  ],
  staff: [
    { group: "staff-list", label: "Staff list", search: "", one: "staff member", many: "staff", empty: UPLOAD },
    { group: "staff-waiting", label: "Not signed up yet", search: "?show=waiting", one: "staff member", many: "staff", empty: WAITING },
    { group: "staff", label: "Signed up", search: "?show=joined", one: "staff member", many: "staff", empty: "Staff appear here once they sign up." },
    { group: "lecturers", label: "Lecturers", search: "?role=lecturers", one: "lecturer", many: "lecturers", empty: "Lecturers appear here once they sign up." },
    { group: "dapu", label: "DAPU", search: "?role=dapu", one: "DAPU member", many: "DAPU members", empty: "Choose Lecturers, then Make DAPU next to someone's name." },
  ],
};
const PROGRAMME: Column = { heading: "Programme", value: (person) => person.programme ?? person.department };
const LEVEL: Column = { heading: "Level", value: (person) => person.level === null ? null : String(person.level) };
const COLUMNS = {
  students: [{ heading: "Matric number", value: (person) => person.matricNumber }, PROGRAMME, LEVEL],
  studentList: [
    { heading: "Matric or reg no", value: (person) => person.matricNumber ?? person.regNumber ?? null }, PROGRAMME, LEVEL,
    { heading: "Admitted", value: (person) => person.admissionYear ? String(person.admissionYear) : null },
  ],
  staff: [{ heading: "Role", value: (person) => person.role }, { heading: "Department", value: (person) => person.department ?? (person.role === "DAPU" ? "Whole university" : null) }],
  staffList: [{ heading: "Staff ID", value: (person) => person.staffId ?? null }, { heading: "Department", value: (person) => person.department }],
} satisfies Record<string, Column[]>;
const columnsOf = (group: Group): Column[] => COLUMNS[group.startsWith("student-") ? "studentList" : group.startsWith("staff-") ? "staffList" : group === "students" ? "students" : "staff"];
const UPLOADS = {
  students: { path: "students", columns: ["Student", "School email", "Matric or reg no", "Programme", "Level"], notes: ["One row per student, with their school email.", "Leave level empty to work it out from the year of admission.", "Uploading again updates students by their number.", "It never makes duplicates and never deletes anyone."] },
  staff: { path: "staff-list", columns: ["Staff member", "School email", "Staff ID", "Department"], notes: ["One row per lecturer, with their school email.", "Uploading again updates people by their staff ID.", "It never makes duplicates and never deletes anyone."] },
};
const PAGES = {
  students: "Upload your student list. Students sign up with the school email on it, and get their details from it.",
  staff: "Upload your staff list. Lecturers sign up with the school email on it, and get their details from it. You choose which of them are DAPU.",
};
const joined = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));

export default function DirectorySection({ kind }: { kind: "students" | "staff" }) {
  const params = useSearchParams();
  const views = VIEWS[kind];
  const search = ["show", "role"].flatMap((key) => params?.get(key) ? [`?${key}=${params.get(key)}`] : [])[0] ?? "";
  const view = views.find((item) => item.search === search) ?? views[0];
  const group = view.group;
  const open = (next: Group) => window.history.replaceState(null, "", window.location.pathname + views.find((item) => item.group === next)!.search);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  // The page belongs to one filter and search, so changing either starts again at page 1.
  const list = `${group}|${query}`;
  const [turned, setTurned] = useState({ list, page: 1 });
  const page = turned.list === list ? turned.page : 1;
  const [attempt, setAttempt] = useState(0);
  const request = `${list}|${page}|${attempt}`;
  const [result, setResult] = useState<{ request: string; view: View; query: string; data?: PeoplePage; failed?: boolean } | null>(null);

  const [deleting, setDeleting] = useState<DirectoryPerson | null>(null);
  const [changing, setChanging] = useState<DirectoryPerson | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  useEffect(() => {
    let left = false;
    api.get<PeoplePage>("/institution-admin/people", { params: { group, q: query, page } })
      .then(({ data }) => { if (!left) setResult({ request, view, query, data }); })
      .catch((err) => { if (left) return; setResult({ request, view, query, failed: true }); loadFailed(kind === "students" ? "the students" : "the staff", err); });
    return () => { left = true; };
  }, [request, group, view, query, page, kind]);

  const loading = result?.request !== request;
  const data = result?.data;
  // What is on screen belongs to the last answer, until the next one arrives.
  const shown = result?.view ?? view;
  const onList = /-(list|waiting)$/.test(shown.group);
  const pages = PAGE_HREF[kind === "students" ? "students" : "directory"];
  // A person's page is about their row on the uploaded list. Views of accounts have it only for staff who are on the list.
  const rowOf = (person: DirectoryPerson) => kind === "staff" ? person.recordId ?? null : onList ? person.id : null;
  const canChange = kind === "staff" || onList;
  const columns = columnsOf(shown.group);
  const title = kind === "students" ? "Students" : "Staff";

  return (
    <Page title={title} description={PAGES[kind]}>
      <CsvImport {...UPLOADS[kind]} onSaved={() => { open(kind === "students" ? "student-list" : "staff-list"); setAttempt((n) => n + 1); }} />
      <Card id={kind} title={view.label}
        description={<span role="status">{!result ? "Loading…" : data ? `${data.total} ${data.total === 1 ? shown.one : shown.many}` : "Not loaded"}</span>}
        side={(
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            <div className="relative min-w-0 flex-1 basis-56 sm:w-80 sm:flex-none">
              <Search size={16} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="search" value={text} onChange={(event) => setText(event.target.value)} maxLength={100} aria-label={`Search ${title.toLowerCase()}`}
                placeholder={group === "staff-list" || group === "staff-waiting" ? "Name, email or full staff ID" : kind === "staff" ? "Name or email" : group === "students" ? "Name, email or full matric number" : "Name, email or full number"} className={`${inputClass} !pl-10`} />
            </div>
            <Dropdown aria-label="Show" className="w-48" value={group} options={views.map((item) => ({ value: item.group, label: item.label }))} onChange={(value) => open(value as Group)} />
          </div>
        )}>
      {!result && <RowBones rows={6} />}
      {result?.failed && <LoadFailed onRetry={() => setAttempt(attempt + 1)} />}
      {data && data.people.length === 0 && (result.query
        ? <Empty icon={Search} title={`Nobody matches “${result.query}”`}>{onList ? "Check the spelling, or search by email or full number." : "Check the spelling, or search by email."}</Empty>
        : <Empty icon={kind === "students" ? GraduationCapIcon : Users} title={shown.group.endsWith("-waiting") ? "Nobody is waiting to sign up" : `No ${shown.many} yet`}>{shown.empty}</Empty>)}
      {data && data.people.length > 0 && (
        <table aria-busy={loading} className={`w-full table-fixed text-left text-sm transition-opacity ${loading ? "opacity-50" : ""}`}>
          <thead className="border-b border-gray-200 text-xs text-gray-500">
            <tr>
              <th scope="col" className="py-3 pr-4 font-medium md:w-[34%]">Name</th>
              {columns.map(({ heading }) => <th key={heading} scope="col" className="hidden py-3 pr-4 font-medium md:table-cell">{heading}</th>)}
              <th scope="col" className="hidden w-28 py-3 font-medium md:table-cell">{onList ? "Account" : "Joined"}</th>
              {canChange && <th scope="col" className={`w-10 py-3 font-medium ${kind === "staff" ? "sm:w-56" : "sm:w-24"}`}><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.people.map((person) => (
              <tr key={person.id}>
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-4">
                  <Initials name={person.name} />
                  <div className="min-w-0">
                  {rowOf(person) ? <Link href={`${pages}/${rowOf(person)}`} className="block truncate font-semibold text-gray-900 hover:underline">{person.name}</Link> : <span className="block truncate font-semibold text-gray-900">{person.name}</span>}
                  {person.email && <span title={person.email} className="block truncate text-gray-500">{person.email}</span>}
                  {/* Phones have room for one column, so the others go under the name. */}
                  <span className="mt-0.5 block text-gray-500 md:hidden">{columns.map(({ heading, value }) => heading === "Level" && value(person) ? `${value(person)} Level` : value(person)).concat(onList && !person.joinedAt ? "Not signed up" : []).filter(Boolean).join(" · ")}</span>
                  </div>
                  </div>
                </td>
                {columns.map(({ heading, value }) => <td key={heading} className="hidden break-words py-4 pr-4 text-gray-700 md:table-cell">{value(person) ?? <span className="text-gray-500">Not set</span>}</td>)}
                <td className="hidden whitespace-nowrap py-4 text-gray-700 md:table-cell">{person.joinedAt ? joined(person.joinedAt) : <span className="text-gray-500">Not signed up</span>}</td>
                {canChange && (
                  <td className="py-4">
                    {/* On phones there is only room for View; its page has the rest. */}
                    <div className="flex items-center justify-end gap-1.5">
                      {/* A HOD can't be DAPU too, and someone who hasn't signed up has no account to give it to. */}
                      {kind === "staff" && person.userId && person.role !== "HOD" && (
                        <button type="button" onClick={() => setChanging(person)} aria-label={person.role === "DAPU" ? `Remove ${person.name} as DAPU` : `Make ${person.name} DAPU`}
                          className={`whitespace-nowrap rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-900 transition hover:bg-gray-200 ${rowOf(person) ? "max-sm:hidden" : ""} ${focusRing}`}>{person.role === "DAPU" ? "Remove DAPU" : "Make DAPU"}</button>
                      )}
                      {rowOf(person) && (
                        <>
                          <Link href={`${pages}/${rowOf(person)}`} title="View" aria-label={`View ${person.name}`} className={roundButton}><Eye size={16} aria-hidden /></Link>
                          <button type="button" title="Delete" aria-label={`Delete ${person.name}`} className={`${roundButton} max-sm:hidden hover:!text-red-600`} onClick={() => setDeleting({ ...person, id: rowOf(person)! })}><Trash2 size={16} aria-hidden /></button>
                        </>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data && <Pager page={data.page} pages={data.pages} busy={loading} onPage={(next) => setTurned({ list, page: next })} />}
      </Card>
      {changing && <DapuDialog person={changing} onClose={() => setChanging(null)} onDone={() => { setChanging(null); setAttempt((n) => n + 1); }} />}
      {deleting && <DeletePerson kind={kind} person={deleting} onClose={() => setDeleting(null)} onDone={() => { setDeleting(null); setAttempt((n) => n + 1); }} />}
    </Page>
  );
}
