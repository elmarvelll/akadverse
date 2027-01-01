import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { getRegisteredCourses } from "@/services/e-learning/courses/registered-courses.service";
import { addDays, localNow, validDate, type OfficialClass } from "@/services/productivity-layer/shared/schedule/domain";
import { localInstant } from "@/services/productivity-layer/shared/analytics/periods";
import { slotTouchesDates } from "@/services/productivity-layer/shared/schedule/timetable";
import { badRequest } from "@/lib/service-error";
import { OfficialTimetableError } from "@/services/productivity-layer/errors";
import { withDiagnosticPhase } from "@/services/productivity-layer/diagnostics";
import { academicScopeForUser } from "@/services/e-learning/tenancy/context";

async function loadTimetable(ownerId: string, includeLecturerNames = true) {
  try {
  // The owner's own school, from their verified membership; no classes without one. Productivity isn't an
  // E-Learning request (it also runs for assistant tool calls), so it can't use requireAcademicContext().
  const scope = await academicScopeForUser(ownerId);
  const context = scope ? await withDiagnosticPhase("academic.context", () => getCurrentAcademicContext(scope)) : null;
  const courses = context?.session && context.semester ? await withDiagnosticPhase("academic.registrations", () => getRegisteredCourses(scope!, ownerId, context, { includeLecturerNames })) : [];
  const sessionId = context?.session?.id, semesterId = context?.semester?.id;
  const entries = courses.length && sessionId && semesterId ? await withDiagnosticPhase("academic.timetable", () => scope!.db.timetableEntry.findMany({ where: {
    courseId: { in: courses.map(c => c.id) }, academicSessionId: sessionId, semesterId, isApproved: true,
  } })) : [];
  return { context, courses, entries };
  } catch (error) { throw new OfficialTimetableError(error); }
}
export interface AcademicRequestCache { source?: ReturnType<typeof loadTimetable>; conflictSource?: ReturnType<typeof loadTimetable> }

// Uses the host's APPROVED registration resolver and current academic context.
// User/programme/department scope is resolved server-side, never from request IDs.
export async function officialClasses(ownerId: string, date: string, timezone: string, cache: AcademicRequestCache = {}, options: { includeLecturerNames?: boolean } = {}): Promise<OfficialClass[]> {
  if (!validDate(date)) throw badRequest("Choose a valid timetable date.");
  const { context, courses, entries } = await (options.includeLecturerNames === false
    ? cache.conflictSource ||= loadTimetable(ownerId, false)
    : cache.source ||= loadTimetable(ownerId));
  if (!context?.session || !context.semester?.startDate || !context.semester.endDate) return [];
  // The current host timetable has campus wall times but no timezone column.
  // Its Nigeria campus convention is Africa/Lagos; convert projected instants
  // to the user's zone without changing the timetable or registration records.
  const semesterStart = context.semester.startDate.toISOString().slice(0, 10), semesterEnd = context.semester.endDate.toISOString().slice(0, 10);
  const dates = [addDays(date, -1), date, addDays(date, 1)].filter(day => day >= semesterStart && day <= semesterEnd);
  if (!dates.length) return [];
  if (!courses.length) return [];
  const weekday = (day: string) => ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][new Date(day + "T12:00:00Z").getUTCDay()];
  return dates.flatMap(campusDate => entries.filter(entry => entry.dayOfWeek === weekday(campusDate)).flatMap(entry => {
    const course = courses.find(c => c.id === entry.courseId)!;
    const start = localInstant(campusDate, entry.startTime, "Africa/Lagos");
    const end = localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos");
    if (start === undefined || end === undefined || end <= start) return [];
    const localStart = localNow(timezone, new Date(start)), localEnd = localNow(timezone, new Date(end));
    const slot = { date: localStart.date, start: localStart.time, end: localEnd.time, timezone };
    if (!slotTouchesDates(slot, [date])) return [];
    return [{ id: `official:${entry.id}:${campusDate}`, sourceId: `${entry.id}:${campusDate}`, registrationId: `${ownerId}:${context.session!.id}:${context.semester!.id}`,
      courseCode: course.code, courseName: course.title, lecturer: course.lecturerName || "Not assigned", venue: entry.venue,
      semester: context.semester!.name, classGroup: "Registered course", state: "scheduled" as const, registrationState: "registered" as const, slot }];
  }));
}
