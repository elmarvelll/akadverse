"use server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { publishedTimetable, type TimetableFilters } from "@/services/e-learning/academic-operations/published-timetable";
import { fullName, resolveIdentities } from "@/services/e-learning/shared/identity";
import TimetableSchedule from "./TimetableSchedule";
import { panel } from "./PageParts";
import { badRequest } from "@/lib/service-error";
export async function filterTimetable(filters: TimetableFilters) {
  const ctx = await requireAcademicContext(["student", "faculty"]);
  if (!filters || typeof filters !== "object" || Object.values(filters).some(value => value !== undefined && (typeof value !== "string" || value.length > 200))) throw badRequest("Invalid timetable filters.");
  const current = await getCurrentAcademicContext(ctx);
  if (!current?.session || !current.semester) return <p className={panel}>No active semester timetable is available.</p>;
  const entries = await publishedTimetable(ctx, current.session.id, current.semester.id, filters);
  const names = await resolveIdentities(entries.flatMap(e=>e.audiences.flatMap(a=>a.curriculumCourse.offerings.flatMap(o=>o.lecturers.map(l=>l.facultyUserId)))));
  return <><TimetableSchedule showFilters={false} entries={entries.filter(e=>e.kind==="LECTURE").map(e=>({id:e.id,code:e.course.code,title:e.course.title,day:e.dayOfWeek,start:e.startTime,end:e.endTime,venue:e.venue,semester:current.semester!.name,published:true,lecturers:[...new Set(e.audiences.flatMap(a=>a.curriculumCourse.offerings.flatMap(o=>o.lecturers.map(l=>fullName(names.get(l.facultyUserId))))))],audiences:e.audiences.map(a=>`${a.curriculumCourse.programme?.name ?? "Programme"} · ${a.curriculumCourse.level} Level`)}))}/>{entries.some(e=>e.kind==="EXAMINATION") && <section className={`${panel} space-y-3`}><h2 className="font-semibold">Official examination timetable</h2>{entries.filter(e=>e.kind==="EXAMINATION").map(e=><article key={e.id} className="rounded-lg border p-3 text-sm"><p className="font-semibold">{e.course.code} · {e.course.title}</p><p className="text-xs text-gray-500">{e.venue}</p><p>{e.examinationDate?.toLocaleDateString() ?? e.dayOfWeek} · {e.startTime}–{e.endTime}</p></article>)}</section>}{entries.length === 1000 && <p className="text-xs text-gray-500">Showing the first 1,000 matching entries. Narrow the filters.</p>}</>;
}
