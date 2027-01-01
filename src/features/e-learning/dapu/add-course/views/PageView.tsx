// DAPU — manage the institution's reusable Course records. Curriculum Management
// allocates them to programmes; creating a Course here does not create an allocation.

import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { getAcademicTree } from "@/services/e-learning/academic-structure/ccmas-reference.service";
import { listManagedCourses } from "@/services/e-learning/courses/course-management.service";
import CourseManagementTable from "../CourseManagementTable";
import CourseImportPanel from "../CourseImportPanel";
import { PageHeading } from "../../components/PageParts";
import { addCourseAction, editCourseAction, setCourseStatusAction, deleteCourseAction } from "@/features/e-learning/dapu/add-course/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";

const input = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900";

export default async function AddCoursePage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const scope = await requireAcademicContext(["dapu"]);
  const [, tree, courses] = await Promise.all([scope.delegated?Promise.resolve():requireElearningRole(["dapu"]).then(requireDapuProfile), getAcademicTree(scope), listManagedCourses(scope)]);
  const departments = tree.flatMap((c) => c.departments.map((d) => ({ id: d.id, code: d.code, name: d.name, college: c.code })));
  const programmes = tree.flatMap(college => college.departments.flatMap(department => department.programmes.map(programme => ({ ...programme, departmentCode: department.code }))));

  return (
    <div className="space-y-6">
      <PageHeading title="Course Management" description="Discover and manage all institution courses. Filter by department, programme, level and status; edit course details or archive courses without losing linked records." />
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      <CourseManagementTable courses={courses} departments={departments} programmes={programmes} editAction={editCourseAction} statusAction={setCourseStatusAction} deleteAction={deleteCourseAction} />
      <h2 className="text-lg font-semibold text-gray-900">Add an institutional course</h2>
      <form action={addCourseAction} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <label className="text-xs font-semibold text-gray-800 lg:col-span-1">Course code<input name="code" required className={`${input} mt-1`} placeholder="Course code" /></label>
        <label className="text-xs font-semibold text-gray-800 lg:col-span-2">Course title<input name="title" required className={`${input} mt-1`} placeholder="Course title" /></label>
        <label className="text-xs font-semibold text-gray-800">Credit units<input name="creditUnits" type="number" min={0} max={30} required className={`${input} mt-1`} placeholder="Units" /></label>
        <label className="text-xs font-semibold text-gray-800 lg:col-span-2">Department (optional)
          <Dropdown name="departmentId" options={[{ value: "", label: "Not tied to a department" }, ...departments.map((d) => ({ value: d.id, label: `${d.name} (${d.college})` }))]} className="mt-1" />
        </label>
        <label className="text-xs font-semibold text-gray-800 lg:col-span-3">Programme (optional)
          <Dropdown aria-label="Owning programme" name="programmeId" search options={[{ value: "", label: "Shared across programmes" }, ...programmes.map(p => ({ value: p.id, label: `${p.code} — ${p.name}` }))]} className="mt-1" />
        </label>
        <p className="text-xs text-gray-500 sm:col-span-2 lg:col-span-3">Select the owning programme when applicable. Department remains optional. Leave both fields blank for a shared course.</p>
        <label className="text-xs font-semibold text-gray-800 sm:col-span-2 lg:col-span-6">Description (optional)<textarea name="description" rows={2} className={`${input} mt-1`} placeholder="Short description" /></label>
        <div className="sm:col-span-2 lg:col-span-6"><SubmitButton className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800">Create course</SubmitButton></div>
      </form>

      <CourseImportPanel departments={departments} programmes={programmes} />
    </div>
  );
}
