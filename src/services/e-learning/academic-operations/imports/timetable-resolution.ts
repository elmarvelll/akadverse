import { issue, type ImportIssue } from "./workbook";
import type { Meeting } from "./timetable-parser";
export const codeKey = (value: string) => value.replace(/\s+/g, "").toUpperCase();
export const venueKey = (building: string, venue: string) => JSON.stringify([building.trim().replace(/\s+/g, " ").toUpperCase(), venue.trim().replace(/\s+/g, " ").toUpperCase()]);
export interface ScheduleLookups {
  courses: { id: string; code: string; title: string }[];
  programmes: { id: string; code: string; name: string }[];
  allocations: { id: string; courseId: string; programmeId: string | null; level: number; courseType: string }[];
  teachers: { courseId: string; userId: string }[];
}
export interface ResolvedMeeting extends Meeting { courseId: string; venueKey: string; audienceIds: string[]; lecturerUserIds: string[]; potential: boolean }
export interface ScheduleMappings { courses?: Record<string, string>; audiences?: Record<string, string[]> }
const overlaps = (a: Meeting, b: Meeting) => a.day === b.day && a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;

export function resolveTimetable(meetings: Meeting[], lookups: ScheduleLookups, mappings: ScheduleMappings = {}) {
  const issues: ImportIssue[] = [], resolved: ResolvedMeeting[] = [];
  const coursesById = new Map(lookups.courses.map(c => [c.id, c]));
  const allocationById = new Map(lookups.allocations.map(a => [a.id, a]));
  const allocationByCourse = new Map<string, typeof lookups.allocations>();
  for (const a of lookups.allocations) allocationByCourse.set(a.courseId, [...(allocationByCourse.get(a.courseId) ?? []), a]);
  const programmeCode = new Map(lookups.programmes.map(p => [p.id, codeKey(p.code)]));
  const teachers = new Map<string, string[]>();
  for (const t of lookups.teachers) teachers.set(t.courseId, [...(teachers.get(t.courseId) ?? []), t.userId]);
  const coursesByCode = new Map<string, typeof lookups.courses>();
  for (const course of lookups.courses) coursesByCode.set(codeKey(course.code), [...(coursesByCode.get(codeKey(course.code)) ?? []), course]);
  const occurrences = new Map<string, number>();
  for (const meeting of meetings) occurrences.set(meeting.code, (occurrences.get(meeting.code) ?? 0) + 1);
  for (const meeting of meetings) {
    const mapped = mappings.courses?.[meeting.code];
    const matches = mapped ? (coursesById.has(mapped) ? [coursesById.get(mapped)!] : []) : coursesByCode.get(meeting.code) ?? [];
    if (matches.length !== 1) { issue(issues, meeting.source, meeting.raw, matches.length ? "Ambiguous course code. Select one institution course explicitly." : "Unknown course code. Correct it or explicitly map it to an existing institution course; combined codes are never split or auto-created."); continue; }
    const course = matches[0];
    const available = (allocationByCourse.get(course.id) ?? []).filter(a => a.programmeId);
    let audiences = available;
    if (meeting.qualifiers.length) {
      audiences = available.filter(a => meeting.qualifiers.some(q => q.level === a.level && programmeCode.get(a.programmeId!) === q.programme));
      for (const qualifier of meeting.qualifiers) if (!audiences.some(a => a.level === qualifier.level && programmeCode.get(a.programmeId!) === qualifier.programme)) issue(issues, meeting.source, meeting.raw, `No assigned active-semester allocation for ${qualifier.programme}:${qualifier.level}.`);
    } else if (mappings.audiences?.[meeting.source]) {
      const ids = mappings.audiences[meeting.source];
      audiences = available.filter(a => ids.includes(a.id));
      if (new Set(ids).size !== ids.length || audiences.length !== ids.length) issue(issues, meeting.source, meeting.raw, "Audience mapping includes an unavailable or duplicate allocation.");
    } else if ((occurrences.get(meeting.code) ?? 0) > 1 && available.length > 1) {
      issue(issues, meeting.source, meeting.raw, "This code occurs more than once with multiple possible audiences. Map each meeting explicitly; parallel groups are not inferred."); continue;
    }
    if (!audiences.length) { issue(issues, meeting.source, meeting.raw, "No eligible course allocation in the active semester's assigned curricula for this meeting."); continue; }
    const key = venueKey(meeting.building, meeting.venue);
    const lecturers = [...new Set((teachers.get(course.id) ?? []))];
    if (!lecturers.length) issue(issues, meeting.source, meeting.raw, "No existing lecturer assignment was found; no staff assignment will be invented.", "WARNING");
    resolved.push({ ...meeting, courseId: course.id, venueKey: key, audienceIds: audiences.map(a => a.id).sort(), lecturerUserIds: lecturers.sort(), potential: audiences.some(a => !["CORE", "COMPULSORY"].includes(a.courseType)) });
  }
  // Multiple explicit, disjoint audiences at exactly the same physical class
  // become one meeting. Repeating an audience remains a duplicate error.
  const physical = new Map<string, ResolvedMeeting>();
  for (const meeting of resolved) {
    const key = JSON.stringify([meeting.day, meeting.startMinutes, meeting.endMinutes, meeting.venueKey, meeting.courseId]);
    const prior = physical.get(key);
    if (!prior) { physical.set(key, meeting); continue; }
    if (meeting.audienceIds.some(id => prior.audienceIds.includes(id))) issue(issues, meeting.source, meeting.raw, "Duplicate physical meeting and audience.");
    prior.audienceIds = [...new Set([...prior.audienceIds, ...meeting.audienceIds])].sort();
    prior.lecturerUserIds = [...new Set([...prior.lecturerUserIds, ...meeting.lecturerUserIds])].sort();
    prior.source += `; ${meeting.source}`;
  }
  const combined = [...physical.values()];
  // Sweep by day/time: compare only concurrently open meetings, not every cell
  // against every other cell in the entire institutional workbook.
  const open: ResolvedMeeting[] = [];
  const sorted = [...combined].sort((a, b) => a.day.localeCompare(b.day) || a.startMinutes - b.startMinutes);
  for (const meeting of sorted) {
    for (let i = open.length - 1; i >= 0; i--) if (open[i].day !== meeting.day || open[i].endMinutes <= meeting.startMinutes) open.splice(i, 1);
    for (const other of open) if (overlaps(meeting, other)) {
      if (meeting.lecturerUserIds.some(id => other.lecturerUserIds.includes(id))) issue(issues, meeting.source, meeting.raw, `Assigned lecturer conflict with ${other.source}.`);
      const a = meeting.audienceIds.map(id => allocationById.get(id)!).filter(Boolean);
      const b = other.audienceIds.map(id => allocationById.get(id)!).filter(Boolean);
      if (a.some(x => b.some(y => x.programmeId === y.programmeId && x.level === y.level))) {
        const compulsory = a.some(x => ["CORE", "COMPULSORY"].includes(x.courseType) && b.some(y => x.programmeId === y.programmeId && x.level === y.level && ["CORE", "COMPULSORY"].includes(y.courseType)));
        issue(issues, meeting.source, meeting.raw, `${compulsory ? "Compulsory cohort conflict" : "Potential elective/optional choice conflict"} with ${other.source}.`, compulsory ? "ERROR" : "WARNING");
      }
    }
    open.push(meeting);
  }
  return { meetings: combined, issues };
}
