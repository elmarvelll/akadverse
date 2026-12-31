import Link from "next/link";
import Form from "next/form";
import { notFound } from "next/navigation";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { curriculumOptions, curriculumPage, getCurriculumVersion, listCurriculumAllocations, searchCurriculumCourses } from "@/services/e-learning/courses/curriculum-management.service";
import { COURSE_TYPE_OPTIONS, courseTypeInput, courseTypeLabel } from "@/services/e-learning/courses/curriculum-course-types";
import { levelsOfProgrammes } from "@/services/e-learning/shared/levels";
import { ServiceError } from "@/lib/service-error";
import { Dropdown } from "@/components/dropdown";
import { PageHeading, EmptyState, field, primary } from "../../components/PageParts";
import { displayDate, DAPU_HOME } from "../../academic-session";
import AllocationActions from "../AllocationActions";
import MutationForm from "../MutationForm";
import AllocationContext from "../AllocationContext";
import ImportPanel from "../ImportPanel";
import CoursePicker from "../CoursePicker";
import { AnimatedDisclosure, MotionPage, MotionSection } from "../../components/MotionPrimitives";
import navigationStyles from "../curriculum-navigation.module.css";

type Query = Record<string, string | undefined>;
const base = `${DAPU_HOME}/curriculum-management`;
export default async function CurriculumDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const scope = await requireAcademicContext(["dapu"]);
  const [{ id }, q] = await Promise.all([params, searchParams]);
  let curriculum;
  try { curriculum = await getCurriculumVersion(scope, id); } catch (e) { if (e instanceof ServiceError && e.status === 404) notFound(); throw e; }
  const editable = curriculum.status === "SAVED" && curriculum.isActive && !curriculum.publishedAt;
  const [options, allocations, available] = await Promise.all([
    curriculumOptions(scope), listCurriculumAllocations(scope, id, { ...q, page: Number(q.page) }),
    editable ? searchCurriculumCourses(scope, q.courseSearch, q.courseDepartment, Number(q.coursePage)) : Promise.resolve({ rows: [], total: 0 }),
  ]);
  const url = (changes: Query) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...q, ...changes })) if (value) query.set(key, value);
    return `${base}/${id}?${query}`;
  };
  const collegeOptions = [...new Map(options.departments.map(d => [d.college.id, d.college])).values()];
  const departments = options.departments.filter(d => !q.college || d.collegeId === q.college);
  const programmes = options.programmes.filter(p => (!q.college || p.department.collegeId === q.college) && (!q.department || p.departmentId === q.department));
  const chosenProgramme = options.programmes.filter(p => !q.programme || p.id === q.programme);
  const editing = editable && q.edit ? allocations.rows.find(r => r.id === q.edit) : undefined;
  return <MotionPage>
    <Link href={base} className={`${navigationStyles.back} text-sm`}>← Back to curricula</Link>
    <PageHeading title={`${curriculum.name} · V${curriculum.version}`} description={curriculum.description || "Institution curriculum blueprint and Course Allocations."} />
    {q.ok && <p role="status" className="text-sm text-green-700">{q.ok}</p>}
    <MotionSection className="space-y-4">
      <div className="flex flex-wrap gap-5 text-sm"><span>Status: <strong>{curriculum.status === "SAVED" ? "Draft" : curriculum.status === "PUBLISHED" ? "Published" : "Archived"}</strong></span><span>{curriculum.isActive ? "Available" : "Inactive"}</span><span>Created {displayDate(curriculum.createdAt)}</span><span>Modified {displayDate(curriculum.updatedAt)}</span>{curriculum.publishedAt && <span>Published {displayDate(curriculum.publishedAt)}</span>}</div>
      <p className="text-sm text-gray-600">Official name / source: {curriculum.source || "Not specified"}. V{curriculum.version} is the version recorded in AkadVerse.</p>
      <p className="text-xs text-gray-500">Course availability, curriculum publication and allocation activity are separate. This version has no session or student assignment.</p>
      <div className="flex flex-wrap gap-4">
        <MutationForm operation="duplicate" curriculumId={id} label="Create new version" confirm="Copy this curriculum and its allocations into a new draft? Existing courses and the original version will be preserved." />
        {editable && <MutationForm operation="publish" curriculumId={id} label="Publish curriculum" confirm="Publish this version as ready for use? Its academic requirements will become read-only. No students or sessions will be assigned." />}
        <MutationForm operation={curriculum.status === "ARCHIVED" ? "restore" : "archive"} curriculumId={id} label={curriculum.status === "ARCHIVED" ? "Restore version" : "Archive version"} confirm={curriculum.status === "ARCHIVED" ? "Restore this version to its previous draft or published state?" : "Archive this curriculum version? Its allocations and history will be preserved."} />
      </div>
    </MotionSection>
    {editable && <AnimatedDisclosure title="Edit draft details"><MutationForm operation="metadata" curriculumId={id} label="Save draft details">
      <label className="block text-sm">Curriculum name<input name="name" className={field} defaultValue={curriculum.name} maxLength={200} required /></label>
      <label className="block text-sm">Official name / source<input name="source" className={field} defaultValue={curriculum.source ?? ""} maxLength={500} /></label>
      <label className="block text-sm">Description<textarea name="description" className={field} defaultValue={curriculum.description ?? ""} maxLength={5000} rows={3} /></label>
    </MutationForm></AnimatedDisclosure>}
    <AnimatedDisclosure title="Course Allocations" defaultOpen className="space-y-4">
      <Form action="" scroll={false} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs">College<Dropdown name="college" defaultValue={q.college ?? ""} search options={[{ value: "", label: "All colleges" }, ...collegeOptions.map(c => ({ value: c.id, label: c.name }))]} /></label>
        <label className="text-xs">Department of programme<Dropdown name="department" defaultValue={q.department ?? ""} search options={[{ value: "", label: "All departments" }, ...departments.map(d => ({ value: d.id, label: d.name }))]} /></label>
        <label className="text-xs">Programme<Dropdown name="programme" defaultValue={q.programme ?? ""} search options={[{ value: "", label: "All programmes" }, ...programmes.map(p => ({ value: p.id, label: `${p.name} (${p.code})` }))]} /></label>
        <label className="text-xs">Academic level<Dropdown name="level" defaultValue={q.level ?? ""} options={[{ value: "", label: "All levels" }, ...levelsOfProgrammes(chosenProgramme).map(l => ({ value: String(l), label: `${l} Level` }))]} /></label>
        <label className="text-xs">Semester<Dropdown name="semester" defaultValue={q.semester ?? ""} options={[{ value: "", label: "All semesters" }, ...options.semesterNames.map(s => ({ value: s, label: s }))]} /></label>
        <label className="text-xs">Course type<Dropdown name="type" defaultValue={courseTypeInput(q.type ?? "")} options={[{ value: "", label: "All types" }, ...COURSE_TYPE_OPTIONS]} /></label>
        <label className="text-xs">Allocation activity<Dropdown name="active" defaultValue={q.active ?? "active"} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }, { value: "all", label: "All allocations" }]} /></label>
        <label className="text-xs">Find allocated course<input name="search" className={field} defaultValue={q.search} maxLength={100} placeholder="Code or title" /></label>
        <button className={primary}>Filter allocations</button><Link href={`${base}/${id}`} className="self-center text-sm text-blue-700">Clear filters</Link>
      </Form>
      {allocations.rows.length ? <div className="overflow-x-auto"><table className="min-w-[1000px] w-full text-left text-xs"><thead className="border-y border-gray-100"><tr>{["Course", "Units", "Owning department", "Programme", "Level", "Semester", "Type", "Activity", ...(editable ? ["Actions"] : [])].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{allocations.rows.map(r => <tr key={r.id}>
        <td className="p-3"><p className="font-semibold">{r.course.code}</p>{r.course.title}</td><td className="p-3">{r.creditUnits}</td><td className="p-3">{r.course.department?.name ?? "Shared course"}</td><td className="p-3">{r.programme?.name ?? "Unavailable programme"}</td><td className="p-3">{r.level}</td><td className="p-3">{r.semesterSlot?.name ?? "Unavailable semester"}</td><td className="p-3">{courseTypeLabel(r.courseType)}</td><td className="p-3">{r.isActive ? "Active allocation" : "Inactive allocation"}{!r.course.isActive && <p className="text-amber-700">Course archived</p>}</td>
        {editable && <td className="w-32 min-w-32 p-3 align-top"><AllocationActions curriculumId={id} allocationId={r.id} courseCode={r.course.code} isActive={r.isActive} editHref={url({ edit: r.id })} /></td>}
      </tr>)}</tbody></table></div> : <EmptyState title="No matching Course Allocations" description={editable ? "Select courses or import allocations below, or adjust the filters." : "Adjust the filters to see the preserved allocations."} />}
      <div className="flex justify-between text-sm"><span>Page {allocations.page}</span><div className="flex gap-4">{allocations.page > 1 && <Link className="text-blue-700" href={url({ page: String(allocations.page - 1), edit: undefined })}>Previous allocations</Link>}{allocations.page * 30 < allocations.total && <Link className="text-blue-700" href={url({ page: String(allocations.page + 1), edit: undefined })}>Next allocations</Link>}</div></div>
    </AnimatedDisclosure>
    {editing && <MotionSection className="space-y-4"><h2 className="font-semibold">Edit allocation: {editing.course.code}</h2><MutationForm operation="edit" curriculumId={id} label="Save allocation"><input type="hidden" name="allocationId" value={editing.id} /><AllocationContext key={editing.id} programmes={options.programmes} semesters={options.semesterNames} initial={{ programmeId: editing.programmeId ?? "", level: editing.level, semester: editing.semesterSlot?.name ?? "", courseType: editing.courseType }} /></MutationForm></MotionSection>}
    {editable && <>
      {options.semesterNames.length === 0 && <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Your institution has no configured semester names. Ask the Institutional Admin to configure them before allocating courses. Your draft can still be saved.</p>}
      <ImportPanel curriculumId={id} references={{ departments: options.departments.map(d => ({ code: d.code, name: d.name })), programmes: options.programmes.map(p => ({ code: p.code, name: p.name, durationYears: p.durationYears, departmentCode: p.department.code })), semesters: options.semesterNames }} />
      <CoursePicker key={id} curriculumId={id} initial={{ ...available, page: curriculumPage(Number(q.coursePage)) }} initialSearch={q.courseSearch} initialDepartment={q.courseDepartment} departments={options.departments} programmes={options.programmes} semesters={options.semesterNames} />
      <AnimatedDisclosure title="Create a new course and allocate it"><MutationForm operation="create-course" curriculumId={id} label="Create course and allocate">
        <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Course code<input className={field} name="code" required maxLength={40} /></label><label className="text-sm">Course title<input className={field} name="title" required maxLength={300} /></label><label className="text-sm">Credit units<input className={field} name="creditUnits" type="number" min={0} max={30} step={1} required /></label><label className="text-sm">Owning department<Dropdown name="departmentId" search options={[{ value: "", label: "Shared course" }, ...options.departments.map(d => ({ value: d.id, label: `${d.code} — ${d.name}` }))]} /></label></div>
        <label className="block text-sm">Course description<textarea className={field} name="courseDescription" maxLength={5000} rows={2} /></label><AllocationContext programmes={options.programmes} semesters={options.semesterNames} /><p className="text-xs text-gray-500">The course and allocation are saved together. The new course will also appear in Course Management.</p>
      </MutationForm></AnimatedDisclosure>

    </>}
    <MotionSection className="space-y-3"><h2 className="font-semibold">Version history</h2>{curriculum.previousVersionId && <p className="text-xs text-gray-500">Copied from a previous curriculum version. <Link className="text-blue-700 underline" href={curriculum.history.some(v => v.id === curriculum.previousVersionId) ? `${base}/${curriculum.previousVersionId}` : base}>View source version</Link></p>}<ul className="space-y-2 text-sm">{curriculum.history.map(v => <li key={v.id}><Link className="text-blue-700 hover:underline" href={`${base}/${v.id}`}>{v.name} · V{v.version}</Link> · {v.status === "SAVED" ? "Draft" : v.status.toLowerCase()}</li>)}</ul><p className="text-xs text-gray-500">Published academic requirements are preserved. Create a new version for substantive changes.</p></MotionSection>
    {editable && <AnimatedDisclosure title="Import reference names, codes and semester names"><div className="grid gap-4 text-xs sm:grid-cols-3"><div><h3 className="font-semibold">Owning departments</h3><ul>{options.departments.map(d => <li key={d.id}>{d.code}: {d.name} ({d.college.code})</li>)}</ul></div><div><h3 className="font-semibold">Programme full names</h3><ul>{options.programmes.map(p => <li key={p.id}>{p.name} ({p.durationYears} years)</li>)}</ul></div><div><h3 className="font-semibold">Semesters</h3><ul>{options.semesterNames.map(s => <li key={s}>{s}</li>)}</ul></div></div></AnimatedDisclosure>}
  </MotionPage>;
}
