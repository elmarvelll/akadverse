import Link from "next/link";
import { requireElearningRole, requireStudentProfile } from "@/services/e-learning/shared/auth";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { findRegistration } from "@/services/e-learning/course-registration/student-registration.service";
import { getStudentEligibleCourses } from "@/services/e-learning/courses/eligible-courses.service";
import { PageHeading, panel, primary } from "@/features/e-learning/shared/academic-operations/PageParts";
import RefreshAcademicData from "@/features/e-learning/shared/academic-operations/RefreshAcademicData";

const labels: Record<string, string> = { PENDING_LEVEL_ADVISOR: "Awaiting level adviser", PENDING_HOD: "Awaiting HOD", APPROVED: "Registered", REJECTED: "Rejected — correction needed" };
export default async function MyCoursesPage() {
  const session = await requireElearningRole(["student"]);
  await requireStudentProfile(session);
  const scope = await requireAcademicContext(["student"]);
  const current = await getCurrentAcademicContext(scope);
  const [learning, registration] = await Promise.all([
    current?.session && current.semester ? getStudentEligibleCourses(scope, scope.userId, current, { includeLecturerNames: false }) : [],
    findRegistration(scope, scope.userId, current),
  ]);
  const submitted = new Set(registration?.items.map(item => item.courseId) ?? []);
  const eligible = new Set(learning.map(course => course.id));
  const courses = new Map(learning.map(course => [course.id, { id: course.id, code: course.code, title: course.title, creditUnits: course.creditUnits }]));
  for (const item of registration?.items ?? []) if (!courses.has(item.courseId)) courses.set(item.courseId, { id: item.courseId, code: item.course.code, title: item.course.title, creditUnits: item.course.creditUnits });
  const status = registration ? labels[registration.status] ?? registration.status : "Not registered yet";
  return <div className="mx-auto max-w-7xl space-y-6">
    <RefreshAcademicData/>
    <PageHeading title="My Courses" description="Your semester courses and their formal registration status. Learning materials remain available for eligible courses while registration is reviewed.">
      <Link href="/student/e-learning/course-control/registration" className={primary}>View Course Registration</Link>
    </PageHeading>
    <section className={`${panel} flex flex-wrap items-center justify-between gap-4`} aria-label="Course registration summary">
      <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{current?.session?.name ?? "No active session"} · {current?.semester?.name ?? "No active semester"}</p><h2 className="mt-2 font-semibold text-gray-900">{status}</h2><p className="mt-1 text-sm text-gray-500">{registration?.status === "APPROVED" ? `${submitted.size} officially registered courses.` : "Formal registration is reviewed by your level adviser and HOD."}</p></div>
      <div className="flex flex-wrap gap-4 text-sm font-semibold text-blue-700"><Link href="/student/e-learning/course-control/registration-status">Registration Status &amp; History</Link><Link href="/student/e-learning/course-control/add-drop">Add / Drop Courses</Link></div>
    </section>
    {!courses.size ? <p className={panel}>Your courses will appear once your university activates the semester and publishes your applicable curriculum.</p> : <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Semester courses">{[...courses.values()].map(course => <article key={course.id} className={`${panel} flex flex-col gap-3`}><p className="text-xs font-bold tracking-wide text-blue-700">{course.code}</p><h2 className="font-semibold text-gray-900">{course.title}</h2><p className="text-sm text-gray-500">{course.creditUnits} credit units</p><p className="text-sm font-medium text-gray-700">{submitted.has(course.id) ? status : "Not submitted for registration"}</p>{eligible.has(course.id) ? <Link className="mt-auto text-sm font-semibold text-blue-700 underline" href={`/student/e-learning/my-learning/${course.id}`}>Open learning</Link> : <p className="text-xs text-gray-500">Learning access follows your current academic eligibility.</p>}</article>)}</section>}
  </div>;
}
