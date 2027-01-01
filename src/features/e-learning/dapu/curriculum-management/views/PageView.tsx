import Link from "next/link";
import Form from "next/form";
import { randomUUID } from "node:crypto";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listCurriculumVersions } from "@/services/e-learning/courses/curriculum-management.service";
import { Dropdown } from "@/components/dropdown";
import { PageHeading, panel, field, primary, EmptyState } from "../../components/PageParts";
import { DAPU_HOME } from "../../academic-session";
import MutationForm from "../MutationForm";
import CurriculumVersionRow from "../CurriculumVersionRow";
import { AnimatedDisclosure, MotionPage, MotionSection } from "../../components/MotionPrimitives";

const base = `${DAPU_HOME}/curriculum-management`;
export default async function CurriculumManagementPage({ searchParams }: { searchParams: Promise<{ search?: string; status?: string; page?: string }> }) {
  const scope = await requireAcademicContext(["dapu"]);
  const q = await searchParams;
  let data;
  try { data = await listCurriculumVersions(scope, { ...q, page: Number(q.page) }); }
  catch (e) {
    if (!["P2021", "P2022"].includes((e as { code?: string }).code ?? "")) throw e;
    return <div className={panel}><PageHeading title="Curriculum Management" description="Curriculum Management is awaiting its database update." /><p role="alert" className="mt-4 text-sm text-amber-800">Ask your administrator to finish the update before creating curriculum versions. Existing academic records are preserved.</p></div>;
  }
  const pageUrl = (page: number) => `${base}?${new URLSearchParams({ search: q.search ?? "", status: q.status ?? "", page: String(page) })}`;
  return <MotionPage>
    <PageHeading title="Curriculum Management" description="Create reusable curriculum versions and allocate institutional courses across programmes, levels and semesters. Publication makes a version ready for use; session and student assignment will follow separately." />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Total curricula / versions", data.counts.total], ["Published", data.counts.published], ["Draft", data.counts.draft], ["Archived", data.counts.archived]].map(([label, count]) => <MotionSection key={label}><p className="text-xs text-gray-500">{label}</p><p className="mt-2 text-2xl font-semibold text-gray-900">{count}</p></MotionSection>)}</div>
    <AnimatedDisclosure title="Create a curriculum from scratch"><MutationForm operation="create" label="Create draft">
      <input type="hidden" name="requestId" value={randomUUID()} />
      <label className="block text-sm">Curriculum name<input className={`${field} mt-1`} name="name" required maxLength={200} /></label>
      <label className="block text-sm">Official name / source<input className={`${field} mt-1`} name="source" maxLength={500} placeholder="Optional university edition or source" /></label>
      <label className="block text-sm">Description<textarea className={`${field} mt-1`} name="description" maxLength={5000} rows={3} /></label>
      <p className="text-xs text-gray-500">No active session or semester is required. After creating the draft, select existing courses, create a course inline, or import a CSV / Excel file. Version numbers track versions in AkadVerse.</p>
    </MutationForm></AnimatedDisclosure>
    <MotionSection className="space-y-4">
      <h2 className="font-semibold">Available curriculum versions</h2>
      <Form action="" scroll={false} className="grid items-end gap-3 sm:grid-cols-[1fr_180px_auto]">
        <label className="text-sm">Search curricula<input className={`${field} mt-1`} name="search" defaultValue={q.search} maxLength={200} placeholder="Curriculum name" /></label>
        <label className="text-sm">Status<Dropdown name="status" defaultValue={q.status ?? ""} options={[{ value: "", label: "All statuses" }, { value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }]} /></label>
        <button className={primary}>Filter curricula</button>
      </Form>
      {data.versions.length ? <div className="overflow-x-auto"><table className="min-w-[900px] w-full text-left text-sm"><thead className="border-y border-gray-100 text-xs text-gray-500"><tr>{["Curriculum / version", "Unique courses", "Course Allocations", "Programmes", "Status", "Created / modified", ""].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{data.versions.map(c => <CurriculumVersionRow key={c.id} curriculum={c} base={base}>
        <MutationForm operation="duplicate" curriculumId={c.id} label="Duplicate version" confirm="Create a new draft with copies of this version's allocations? The underlying courses will be reused." />
      </CurriculumVersionRow>)}</tbody></table></div> : <EmptyState title="No matching curriculum versions" description="Create a draft above, then select or import its course allocations." />}
      <div className="flex items-center justify-between text-sm"><span>{data.total} matching versions · Page {data.page}</span><div className="flex gap-4">{data.page > 1 && <Link className="text-blue-700" href={pageUrl(data.page - 1)}>Previous</Link>}{data.page * 20 < data.total && <Link className="text-blue-700" href={pageUrl(data.page + 1)}>Next</Link>}</div></div>
    </MotionSection>
  </MotionPage>;
}
