// src/services/e-learning/academic-structure/academic-calendar.service.ts
//
// DAPU-side academic calendar management — creating sessions/semesters and
// setting which one is "current" (AGENTS.md §31). Until now the only way
// to do this was the seed script; this is the real admin path every other
// page's getCurrentAcademicContext() depends on.
//
// Everything is within the DAPU's school (phase 2 step 7): `scope` comes from requireAcademicContext(). Another
// school's session or semester is "not found", and making one current never touches another school's.

import { badRequest, conflict, notFound } from "@/lib/service-error";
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

// ---------------------------------------------------------------------------
// Dates (roles plan, phase 7). DAPU sets start and end dates for sessions and semesters. A semester must fall
// inside its session's dates (when the session has them), and semesters of one session can't overlap.
// ---------------------------------------------------------------------------
const day = 24 * 60 * 60 * 1000;

function checkRange(startDate: Date, endDate: Date, what: string) {
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) throw badRequest(`Enter the ${what}'s start and end dates.`);
  if (endDate <= startDate) throw badRequest(`The ${what}'s end date must be after its start date.`);
  if (endDate.getTime() - startDate.getTime() > 2 * 366 * day) throw badRequest(`A ${what} can't be longer than two years. Check the years in the dates.`);
}
const show = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(d);

export async function setSessionDates(scope: AcademicScope, sessionId: string, startDate: Date, endDate: Date) {
  checkRange(startDate, endDate, "session");
  const session = await scope.db.academicSession.findUnique({ where: { id: sessionId }, include: { semesters: true } });
  if (!session) throw notFound("Session not found.");
  const outside = session.semesters.find((semester) => semester.startDate < startDate || semester.endDate > endDate);
  if (outside) throw conflict(`${outside.name} semester runs ${show(outside.startDate)} to ${show(outside.endDate)}, outside those dates. Change the semester first.`);
  return scope.db.academicSession.update({ where: { id: sessionId }, data: { startDate, endDate } });
}

async function checkSemesterFits(scope: AcademicScope, sessionId: string, startDate: Date, endDate: Date, exceptSemesterId?: string) {
  const session = await scope.db.academicSession.findUnique({ where: { id: sessionId }, include: { semesters: true } });
  if (!session) throw notFound("Session not found.");
  if (session.startDate && session.endDate && (startDate < session.startDate || endDate > session.endDate)) {
    throw badRequest(`The semester must fall within the ${session.name} session: ${show(session.startDate)} to ${show(session.endDate)}.`);
  }
  const overlap = session.semesters.find((semester) => semester.id !== exceptSemesterId && semester.startDate < endDate && startDate < semester.endDate);
  if (overlap) throw conflict(`Those dates overlap ${overlap.name} semester (${show(overlap.startDate)} to ${show(overlap.endDate)}).`);
}

export async function setSemesterDates(scope: AcademicScope, semesterId: string, startDate: Date, endDate: Date) {
  checkRange(startDate, endDate, "semester");
  const semester = await scope.db.semester.findUnique({ where: { id: semesterId } });
  if (!semester) throw notFound("Semester not found.");
  await checkSemesterFits(scope, semester.academicSessionId, startDate, endDate, semester.id);
  return scope.db.semester.update({ where: { id: semesterId }, data: { startDate, endDate } });
}

/**
 * Adds a semester using one of the names the institution admin chose (AcademicWorkspace.semesterNames); its order
 * in the session is the name's position in that list. Schools without names yet type one, as before.
 */
export async function addNamedSemester(scope: AcademicScope, semesterNames: string[], sessionId: string, name: string, startDate: Date, endDate: Date) {
  const value = name.trim();
  checkRange(startDate, endDate, "semester");
  let sequence: number;
  if (semesterNames.length) {
    const index = semesterNames.indexOf(value);
    if (index < 0) throw badRequest(`Choose one of your school's semester names: ${semesterNames.join(", ")}.`);
    sequence = index + 1;
  } else {
    if (!value) throw badRequest("Enter the semester's name, for example First semester.");
    sequence = (await scope.db.semester.count({ where: { academicSessionId: sessionId } })) + 1;
  }
  await checkSemesterFits(scope, sessionId, startDate, endDate);
  return createSemester(scope, sessionId, value, sequence, startDate, endDate);
}
