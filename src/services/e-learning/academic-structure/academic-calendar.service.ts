// src/services/e-learning/academic-structure/academic-calendar.service.ts
//
// DAPU-side academic calendar management — creating sessions/semesters and
// setting which one is "current" (AGENTS.md §31). Until now the only way
// to do this was the seed script; this is the real admin path every other
// page's getCurrentAcademicContext() depends on.
//
// Everything is within the DAPU's school (phase 2 step 7): `scope` comes from requireAcademicContext(). Another
// school's session or semester is "not found", and making one current never touches another school's.

import { badRequest, notFound } from "@/lib/service-error";
import { syncAllFacultyAdvisorState } from "@/services/e-learning/shared/level-advisor-state";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

export async function listSessions(scope: AcademicScope) {
  return scope.db.academicSession.findMany({
    include: { semesters: true },
    orderBy: { name: "desc" },
  });
}

// The session name is the academic year (YYYY/YYYY, consecutive years); no dates are required.
export async function createSession(scope: AcademicScope, name: string) {
  const value = name.trim();
  const m = /^(\d{4})\/(\d{4})$/.exec(value);
  if (!m || Number(m[2]) !== Number(m[1]) + 1) throw badRequest("Session must look like 2026/2027 (two consecutive years).");
  if (await scope.db.academicSession.findFirst({ where: { name: value } })) throw badRequest("That session already exists.");
  return scope.db.academicSession.create({ data: { name: value } });
}

export async function setCurrentSession(scope: AcademicScope, sessionId: string) {
  if (!(await scope.db.academicSession.findUnique({ where: { id: sessionId }, select: { id: true } }))) throw notFound("Session not found.");
  await scope.db.$transaction([
    scope.db.academicSession.updateMany({ data: { isCurrent: false }, where: { isCurrent: true, NOT: { id: sessionId } } }),
    scope.db.academicSession.update({ where: { id: sessionId }, data: { isCurrent: true } }),
  ]);
  // "Current Level Advisor" is per current session, so re-derive it for this school's lecturers.
  await syncAllFacultyAdvisorState(scope);
}

// Semester names are data (e.g. "Alpha"/"Omega"), never hard-coded; `sequence` orders them within the session.
export async function createSemester(scope: AcademicScope, sessionId: string, name: string, sequence: number, startDate: Date, endDate: Date) {
  if (!name.trim()) throw badRequest("Semester name is required.");
  if (!Number.isInteger(sequence) || sequence < 1) throw badRequest("Sequence must be a positive whole number.");
  if (endDate <= startDate) throw badRequest("End date must be after start date.");
  if (!(await scope.db.academicSession.findUnique({ where: { id: sessionId }, select: { id: true } }))) throw notFound("Session not found.");
  const clash = await scope.db.semester.findFirst({
    where: { academicSessionId: sessionId, OR: [{ sequence }, { name: name.trim() }] },
  });
  if (clash) throw badRequest("This session already has a semester with that name or sequence.");
  return scope.db.semester.create({ data: { academicSessionId: sessionId, name: name.trim(), sequence, startDate, endDate } });
}

export async function setCurrentSemester(scope: AcademicScope, semesterId: string) {
  const semester = await scope.db.semester.findUnique({ where: { id: semesterId } });
  if (!semester) throw notFound("Semester not found.");

  await scope.db.$transaction([
    // One current semester per school (an index enforces it): clear the school's others first.
    scope.db.semester.updateMany({ data: { isCurrent: false }, where: { isCurrent: true, NOT: { id: semesterId } } }),
    scope.db.semester.update({ where: { id: semesterId }, data: { isCurrent: true } }),
  ]);
}
