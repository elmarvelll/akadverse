// Compatibility entry points for older DAPU forms. All period mutations share the new lifecycle rules.
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import type { AcademicContext, AcademicScope } from "../tenancy/context";
import { activateAcademicSession, changeSemesterActivation, configureSemesterDates, createAcademicSession, withAcademicPeriod } from "../academic-administration/periods.service";
import { assertDateRange } from "../academic-administration/rules";

function dapuActor(scope: AcademicScope): AcademicContext {
  if (!("role" in scope) || scope.role !== "dapu" || !("userId" in scope) || typeof scope.userId !== "string") throw forbidden("An authorized DAPU context is required.");
  return { ...scope, role: "dapu", userId: scope.userId };
}
export async function listSessions(scope: AcademicScope) {
  return scope.db.academicSession.findMany({ include: { semesters: true }, orderBy: [{ startYear: "desc" }, { name: "desc" }] });
}
export async function createSession(scope: AcademicScope, name: string) {
  const match = /^(\d{4})\/(\d{4})(?: Session)?$/.exec(name.trim());
  if (!match) throw badRequest("Use the session creation form to choose start and end years and an optional name.");
  return createAcademicSession(dapuActor(scope), { startYear: match[1], endYear: match[2], name });
}
export async function setCurrentSession(scope: AcademicScope, id: string) { return activateAcademicSession(dapuActor(scope), id); }
export async function setCurrentSemester(scope: AcademicScope, id: string) { return changeSemesterActivation(dapuActor(scope), id, true); }
export async function setSemesterDates(scope: AcademicScope, id: string, start: Date, end: Date, expectedUpdatedAt?: string) {
  if (!expectedUpdatedAt) throw conflict("Use Sessions & Semesters to review and confirm date changes against the current version.");
  return configureSemesterDates(dapuActor(scope), id, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10), expectedUpdatedAt);
}
export async function createSemester(scope: AcademicScope, sessionId: string, name: string, sequence: number, start: Date, end: Date) {
  dapuActor(scope);
  const existing = await scope.db.semester.findFirst({ where: { academicSessionId: sessionId, name, sequence } });
  if (!existing) throw conflict("Semester records are generated automatically when a session is created. Do not add them manually.");
  return configureSemesterDates(dapuActor(scope), existing.id, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10), existing.updatedAt.toISOString());
}
export async function addNamedSemester(scope: AcademicScope, names: string[], sessionId: string, name: string, start: Date, end: Date) {
  const sequence = names.indexOf(name.trim()) + 1;
  if (!sequence) throw badRequest("Choose an institutional semester definition.");
  return createSemester(scope, sessionId, name.trim(), sequence, start, end);
}
export async function setSessionDates(scope: AcademicScope, sessionId: string, startDate: Date, endDate: Date) {
  dapuActor(scope); assertDateRange(startDate, endDate);
  return withAcademicPeriod(scope, async tx => {
    const s = await tx.academicSession.findUnique({ where: { id: sessionId } });
    if (!s) throw notFound("Session not found.");
    if (s.completedAt || !s.isActive) throw conflict("Completed sessions are read-only.");
    return tx.academicSession.update({ where: { id: sessionId }, data: { startDate, endDate } });
  });
}
