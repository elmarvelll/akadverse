import { Bone, LoadingRegion } from "@/features/e-learning/shared/components/Skeletons";
import { Suspense } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

import { requireElearningRole } from "@/services/e-learning/shared/auth";
import { getDapuFrontendData, getDapuFoundationData } from "../../frontend-data";
import { DAPU_HOME, DAPU_SETUP, displayDate, daysBetween, operationsReady } from "../../academic-session";
import { EmptyState, FeatureLink, PageHeading, primary } from "../../components/PageParts";
import { MotionBar, MotionPage, MotionSection } from "../../components/MotionPrimitives";
import { getPopulationData, getLecturerCount, getRegistrationData, getDeadlineData, getRecentData, getPolicyData, getUploadChecklist } from "../data";

function Population({ title, items }: { title: string; items: { name: string; count: number }[] }) {
  const max = Math.max(1, ...items.map(item => item.count));
  return (
    <MotionSection>
      <h2 className="mb-5 font-semibold text-gray-900">
        {title}
      </h2>
      {items.length ?
        <ul className="space-y-4">
          {items.map(item =>
            <li key={item.name}>
              <div className="mb-1.5 flex justify-between gap-3 text-xs">
                <span className="truncate text-gray-600">
                  {item.name}
                </span>
                <span className="font-semibold tabular-nums text-gray-900">
                  {item.count}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-blue-50" aria-hidden>
                <MotionBar percent={item.count / max * 100} />
              </div>
            </li>
          )}
        </ul> :
        <EmptyState title="No student data yet" description="Population statistics appear when academic student profiles are available." />
      }
    </MotionSection>
  );
}
function SectionLoading({ label, variant = "section" }: { label: string; variant?: "section" | "statistics" | "population" }) {
  if (variant === "statistics") {
    return (
      <LoadingRegion label={label}>
        <div className="space-y-3">
          <Bone className="h-24 w-full sm:h-28" />
          <Bone className="h-24 w-full sm:h-28" />
        </div>
      </LoadingRegion>
    );
  }
  const count = variant === "population" ? 3 : 1;
  const grid = variant === "population" ? "grid gap-5 xl:grid-cols-3" : "space-y-4";
  return (
    <LoadingRegion label={label}>
      <div className={grid}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
            <Bone className="h-4 w-2/3 max-w-40" />
            <div className="space-y-4">
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-5/6" />
              <Bone className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}
async function AcademicStatus() {
  const { session, state } = await getDapuFrontendData();
  const semester = session?.semesters.find(item => item.id === state.semesterId);
  return (
    <MotionSection label="Academic status" className="dapu-academic-status border-gray-200 bg-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-600">
            Academic status
          </p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {session?.name ?? "No active session"}
            <span className="font-normal text-gray-400">
              /
            </span> {state.semesterName ?? "No active semester"}
          </h2>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${operationsReady(state) ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>
          {operationsReady(state) ? "Academic operations active" : "Academic setup required"}
        </span>
      </div>
      <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <dt className="text-gray-500">
            Session dates
          </dt>
          <dd className="mt-1 text-gray-900">
            {displayDate(session?.startDate ?? null)} – {displayDate(session?.endDate ?? null)}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">
            Semester dates
          </dt>
          <dd className="mt-1 text-gray-900">
            {displayDate(semester?.startDate ?? null)} – {displayDate(semester?.endDate ?? null)}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">
            Activation
          </dt>
          <dd className="mt-1 text-gray-900">
            Session: {state.sessionActive ? "Active" : "Inactive"} · Semester: {state.semesterActive ? "Active" : "Inactive"}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">
            Remaining semester duration
          </dt>
          <dd className="mt-1 text-gray-900">
            {semester ? `${daysBetween(new Date(), semester.endDate)} days` : "Not available"}
          </dd>
        </div>
      </dl>
      {!operationsReady(state) &&
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
          <p className="text-sm text-gray-600">
            Configure semesters before starting operations. Persistent academic configuration stays available.
          </p>
          <Link href={DAPU_SETUP} className="text-sm font-semibold text-blue-700">
            Complete academic setup →
          </Link>
        </div>}
    </MotionSection>
  );
}
async function Statistics() {
  const [foundation, students, lecturers, { pending }] = await Promise.all([getDapuFoundationData(), getPopulationData(), getLecturerCount(), getRegistrationData()]);
  const { tree, departments, courses, published } = foundation;
  const population = students.reduce((sum, row) => sum + row._count, 0);
  const metrics = [["Students", population], ["Lecturers", lecturers], ["Colleges", tree.length], ["Departments", departments.length], ["Programmes", foundation.programmes.length], ["Courses", courses], ["Published curricula", published], ["Pending registrations", pending]] as const;
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label="Institution statistics">
      {metrics.map(([label, value]) =>
        <MotionSection key={label}>
          <p className="text-xs text-gray-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-gray-900">
            {value == null ? "—" : value.toLocaleString()}
          </p>{value == null &&
            <p className="mt-1 text-[11px] text-gray-400">
              Application feed not connected
            </p>}
        </MotionSection>)}

    </section>
  );
}
async function PopulationCharts() {
  const [{ tree, departments }, students] = await Promise.all([getDapuFoundationData(), getPopulationData()]);
  const levelCounts = new Map<number, number>();
  students.forEach(item => levelCounts.set(item.level, (levelCounts.get(item.level) ?? 0) + item._count));
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <Population title="Students by college" items={tree.map(college => ({ name: college.name, count: students.filter(item => college.departments.some(department => department.id === item.departmentId)).reduce((sum, item) => sum + item._count, 0) }))} />
      <Population title="Students by department" items={departments.map(department => ({ name: department.name, count: students.filter(item => item.departmentId === department.id).reduce((sum, item) => sum + item._count, 0) })).filter(item => item.count > 0)} />
      <Population title="Students by level" items={[...levelCounts].sort(([a], [b]) => a - b).map(([level, count]) => ({ name: `${level} Level`, count }))} />
    </div>
  );
}
async function RegistrationProgress() {
  const { approved, pending, totalRegistrations } = await getRegistrationData();
  return (
    <MotionSection>
      <h2 className="font-semibold text-gray-900">
        Course registration progress
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        {approved} approved of {totalRegistrations} submitted registrations · {pending} pending
      </p>
      <div role="progressbar" aria-label="Approved registrations" aria-valuemin={0} aria-valuemax={Math.max(1, totalRegistrations)} aria-valuenow={approved} className="mt-5 h-3 overflow-hidden rounded-full bg-blue-50">
        <MotionBar percent={approved / Math.max(1, totalRegistrations) * 100} />
      </div>
      <div className="mt-5">
        <FeatureLink href="applications-approvals" title="Applications & Approvals" description="View the central queue and existing delegated approval stages." />
      </div>
    </MotionSection>
  );
}
async function SetupChecklist() {
  const [{ session, state, readiness }, policies, { courses, published }, uploads] = await Promise.all([getDapuFrontendData(), getPolicyData(), getDapuFoundationData(), getUploadChecklist()]);
  const checklist = [
    ...readiness.foundation.map(item => ({ text: item.label, done: item.complete, href: item.href.replace("/dapu/e-learning/", "") })),
    { text: `Curriculum assignments: ${readiness.coverage.filter(c => c.valid).length}/${readiness.levels.length} levels`, done: readiness.assignmentsComplete, href: "sessions-semesters?tab=1" },
    { text: "View the academic session", done: !!session, href: "sessions-semesters" },
    { text: "Configure semester dates", done: !!readiness.intendedSemester?.startDate && !!readiness.intendedSemester.endDate, href: "sessions-semesters" },
    { text: "Populate institution courses", done: courses > 0, href: "course-management" },
    { text: "Configure programme durations and curricula", done: published > 0, href: "curriculum-management" },
    { text: "Review academic policies", done: !!policies, href: "academic-policies" },
    { text: "Activate the applicable semester", done: operationsReady(state), href: "sessions-semesters" },
    ...uploads.map(item => ({ text: item.label, done: item.complete, href: item.href.replace("/dapu/e-learning/", "") })),
  ];

  return (
    <MotionSection>
      <h2 className="mb-4 font-semibold text-gray-900">
        Academic setup checklist
      </h2>
      <p className="mb-4 text-xs text-gray-500">
        {checklist.filter(item => item.done).length} of {checklist.length} checkpoints complete. Timetable and calendar uploads are informational and do not block academic operations.
      </p>
      <ul className="space-y-3">
        {checklist.map(item =>
          <li key={item.text}>
            <Link href={`${DAPU_HOME}/${item.href}`} className="flex items-center gap-3 text-sm text-gray-700 hover:text-blue-700">
              <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${item.done ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
                {item.done &&
                  <Check size={12} aria-hidden />}
              </span>{item.text}
            </Link>
          </li>)}
      </ul>
    </MotionSection>
  );
}
async function Deadlines() {
  const deadlines = await getDeadlineData();
  return (
    <MotionSection>
      <h2 className="mb-4 font-semibold text-gray-900">
        Academic deadlines
      </h2>{deadlines.length ?
        <ul className="divide-y divide-gray-100">
          {deadlines.map(deadline =>
            <li key={deadline.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span className="text-gray-700">
                {deadline.type.replaceAll("_", " ").toLowerCase()}
              </span>
              <span className="text-gray-500">
                {displayDate(deadline.startDate)} – {displayDate(deadline.endDate)}
              </span>
            </li>)}
        </ul> :
        <EmptyState title="No configured deadlines" description="Configure registration and application periods in Calendar & Timelines." />}
    </MotionSection>
  );
}
async function RecentActivity() {
  const recent = await getRecentData();
  return (
    <MotionSection>
      <h2 className="mb-4 font-semibold text-gray-900">
        Recent curriculum activity
      </h2>{recent.length ?
        <ul className="divide-y divide-gray-100">
          {recent.map(item =>
            <li key={item.id} className="py-3 text-sm">
              <p className="font-medium text-gray-700">
                {(item.programme?.name ?? "Institution curriculum")}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {item.name} · {item.status.toLowerCase()} · {displayDate(item.updatedAt)}
              </p>
            </li>)}
        </ul> :
        <EmptyState title="No curriculum activity yet" description="Saved curriculum changes will appear here. The full academic audit feed is a separate preview." />}
    </MotionSection>
  );
}
export default async function DapuDashboardPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [, q] = await Promise.all([requireElearningRole(["dapu"]), searchParams]);
  return (
    <MotionPage>
      <div>
        <PageHeading title="Welcome DAPU" description="Your institution’s academic setup, configuration and operations in one place.">
          <Link href={DAPU_SETUP} className={primary}>
            Manage semesters
            <ArrowRight size={15} aria-hidden />
          </Link>
        </PageHeading>
      </div>
      <Suspense fallback={<SectionLoading label="Checking academic status" />}>
        <AcademicStatus />
      </Suspense>
      {q.ok &&
        <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-900">
          {q.ok}
        </p>}
      {q.error &&
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-900">
          {q.error}
        </p>}
      <Suspense fallback={
        <SectionLoading label="Loading institution statistics" variant="statistics" />}>
        <Statistics />
      </Suspense>
      <Suspense fallback={
        <SectionLoading label="Loading student population" variant="population" />}>
        <PopulationCharts />
      </Suspense>

      <div className="grid gap-5 lg:grid-cols-2">
        <Suspense fallback={
          <SectionLoading label="Loading registration progress" />}>
          <RegistrationProgress />
        </Suspense>
        <Suspense fallback={
          <SectionLoading label="Checking academic setup" />}>
          <SetupChecklist />
        </Suspense>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Suspense fallback={
          <SectionLoading label="Loading academic deadlines" />}>
          <Deadlines />
        </Suspense>
        <Suspense fallback={
          <SectionLoading label="Loading recent curriculum activity" />}>
          <RecentActivity />
        </Suspense>
      </div>
    </MotionPage>
  );
}
