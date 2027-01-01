// src/services/e-learning/academic-structure/faculty-timetable.service.ts
//
// The Faculty Dashboard's timetable (AGENTS.md §17) — approved
// TimetableEntry rows for this faculty member's assigned courses this
// session/semester. Unapproved entries never surface here (AGENTS.md §28
// — a timetable only becomes available to faculty/students once DAPU
// approves it; that approval screen is Phase 6, so for now an entry has to
// be marked approved directly, e.g. by the seed script).

import type { AcademicScope } from "../tenancy/context";
import type { CurrentAcademicContext } from "../shared/academic-calendar";
import { publishedTimetable } from "../academic-operations/published-timetable";
export async function getFacultyTimetable(scope: AcademicScope, facultyUserId: string, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) return [];
  return publishedTimetable({...scope,userId:facultyUserId,role:"faculty"},academicContext.session.id,academicContext.semester.id);
}
