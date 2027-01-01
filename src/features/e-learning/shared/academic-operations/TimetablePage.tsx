import TimetableFilterRegion from "./TimetableFilterRegion";
import { filterTimetable } from "./timetable-actions";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { type TimetableFilters } from "@/services/e-learning/academic-operations/published-timetable";
import { lecturerAnnouncementAllocations } from "@/services/e-learning/academic-operations/announcements";
import { getStudentEligibleCourses } from "@/services/e-learning/courses/eligible-courses.service";
import { PageHeading, panel } from "./PageParts";
export default async function TimetablePage({ searchParams }: { searchParams: Promise<TimetableFilters> }) {
  const ctx = await requireAcademicContext(["student", "faculty"]);
  const filters = await searchParams;
  const current = await getCurrentAcademicContext(ctx);
  if (!current?.session || !current.semester) return <p className={panel}>No active semester timetable is available.</p>;
  const [results, allocations, eligible] = await Promise.all([filterTimetable(filters), ctx.role === "faculty" ? lecturerAnnouncementAllocations(ctx) : [], ctx.role === "student" ? getStudentEligibleCourses(ctx, ctx.userId, current, { includeLecturerNames: false }) : []]);
  const courses = new Map([...eligible.map(c=>[c.id,{id:c.id,code:c.code}] as const), ...allocations.map(a=>[a.courseId,{id:a.courseId,code:a.course.code}] as const)]);
  const programmes = new Map(allocations.flatMap(a=>a.programme ? [[a.programme.id,a.programme.name] as const] : []));
  return <div className="space-y-6"><PageHeading title="Timetable" description={`${current.session.name} · ${current.semester.name}. ${ctx.role === "student" ? "Your eligible learning courses, independent of registration approval." : "Your current assigned teaching schedule."}`}/><TimetableFilterRegion initialResults={results} initialFilters={filters} courseOptions={[...courses.values()].map(c=>({value:c.id,label:c.code}))} programmeOptions={ctx.role === "faculty" ? [...programmes].map(([value,label])=>({value,label})) : undefined} levels={[...new Set(allocations.map(a=>a.level))].sort()}/></div>;
}
