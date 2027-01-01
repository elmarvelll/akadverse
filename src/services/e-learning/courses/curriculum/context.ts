// src/services/e-learning/courses/curriculum/context.ts
//
// Shared context for the Course Structure workflow (split across this folder):
//   context.ts (this file) · get-structure-view · list-elective-candidates · save-course-selection
//   load-curriculum · level-advisor-checklist · publish-structures · list-structures-for-review
//   and the HOD half in hod/curriculum-review.ts.
//
// Course Structure workflow — DAPU builds the operational curriculum for
// Programme + Level + Session + Semester, then submits it to the HOD:
//
//   (DAPU: Save Courses) --> SAVED --(DAPU: Publish to HOD)--> PENDING_HOD
//   PENDING_HOD --(HOD approves)--> PUBLISHED  (students can now register; no further DAPU step)
//   PENDING_HOD --(HOD returns)--> RETURNED --(DAPU edits + Save Courses)--> SAVED
// There is no draft state: nothing is stored until DAPU presses Save Courses.
//
// Courses reach a curriculum two ways, and that source is recorded on the
// CurriculumCourse: picked from the CCMAS reference (source CCMAS) or added by
// the university (source UNIVERSITY, incl. electives). CCMAS data is only ever
// read here — it never creates a curriculum by itself (spec §58). Every id from
// the client is re-validated against the database; nothing is trusted.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicDatabase } from "@/services/e-learning/tenancy/database";
import { badRequest } from "@/lib/service-error";
import type { CurriculumCourseType, CurriculumStatus } from "@/generated/prisma-elearning";
import { assertProgrammeLevel } from "@/services/e-learning/shared/levels";

export interface StructureContext {
  collegeId: string;
  departmentId: string;
  programmeId: string;
  level: number;
  academicSessionId: string;
  semesterId: string;
}

// The chain College -> Department -> Programme and Session -> Semester must be
// a real chain in the database, not just five independently valid ids.
export async function resolveContext(scope: AcademicScope, ctx: StructureContext) {
  if (!Number.isInteger(ctx.level) || ctx.level < 100 || ctx.level > 700 || ctx.level % 100 !== 0) {
    throw badRequest("Choose a level, for example 100 or 200.");
  }
  const [programme, semester] = await Promise.all([
    scope.db.programme.findUnique({ where: { id: ctx.programmeId }, include: { department: true, ccmasProgramme: { include: { discipline: { include: { document: true } } } } } }),
    scope.db.semester.findUnique({ where: { id: ctx.semesterId }, include: { academicSession: true } }),
  ]);
  if (!programme || programme.departmentId !== ctx.departmentId || programme.department.collegeId !== ctx.collegeId) {
    throw badRequest("The college, department and programme don't match.");
  }
  if (!semester || semester.academicSessionId !== ctx.academicSessionId) {
    throw badRequest("That semester doesn't belong to the selected academic session.");
  }
  // The level must be one the programme has (roles plan, phase 7: levels come from its years).
  assertProgrammeLevel(programme, ctx.level);
  return { programme, semester, session: semester.academicSession };
}

// The working curriculum for a context: the newest version that isn't archived.
// A structure can be changed before it reaches the HOD, after the HOD returns it, or after it was published.
// PUBLISHED is editable too, but a real change to it is a "reopen": the structure goes back to the HOD
// for re-approval and the affected students' registrations are cleared (see saveCourseSelection).
export const EDITABLE: CurriculumStatus[] = ["SAVED", "RETURNED", "PUBLISHED"];
export type Db = Pick<AcademicDatabase, "curriculum">;

// `db`: the school's client, or a transaction on it.
export async function currentCurriculum(db: Db, programmeId: string, academicSessionId: string, semesterId: string) {
  return db.curriculum.findFirst({
    where: { programmeId, academicSessionId, semesterId, status: { not: "ARCHIVED" } },
    orderBy: { version: "desc" },
  });
}

// CCMAS status letter -> the existing course-type enum. Values not in the
// enum's vocabulary (e.g. "R" required) map to CORE; nothing else is guessed.
export function courseTypeFromLetter(letter: string): CurriculumCourseType {
  if (letter === "E") return "ELECTIVE";
  if (letter === "O") return "OPTIONAL";
  return "CORE";
}
