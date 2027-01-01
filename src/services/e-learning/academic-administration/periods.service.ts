import { closePeriodOperations } from "../academic-operations/close-period";
import type { AcademicContext, AcademicScope } from "../tenancy/context";
import type { AcademicTransaction } from "../tenancy/database";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { sessionInput, calendarDate, assertDateRange, semesterDatesWithinSession } from "./rules";
import { academicReadiness } from "./readiness";
import { syncAllFacultyAdvisorStateInTransaction } from "../shared/level-advisor-state";

export const assertDapu = (scope: Pick<AcademicContext, "role">) => { if (scope.role !== "dapu") throw forbidden("Only DAPU can manage academic periods."); };
export async function lockAcademicPeriod(tx: AcademicTransaction, institutionId: string) {
  const key = `${institutionId}:academic-period`;
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text`;
}
export async function withAcademicPeriod<T>(scope: AcademicScope, work: (tx: AcademicTransaction) => Promise<T>) {
  return scope.db.$transaction(async tx => { await lockAcademicPeriod(tx, scope.institutionId); return work(tx); }, { timeout: 30000, maxWait: 10000 });
}
async function editableSession(tx: AcademicTransaction, id: string) {
  const session = await tx.academicSession.findUnique({ where: { id }, include: { semesters: true } });
  if (!session) throw notFound("Academic session not found.");
  if (session.completedAt || !session.isActive) throw conflict("This academic session is completed or unavailable and read-only. Review legacy inactive sessions before migration.");
  return session;
}
export async function createAcademicSession(scope: AcademicContext, input: Parameters<typeof sessionInput>[0]) {
  assertDapu(scope);
  const data = sessionInput(input);
  return withAcademicPeriod(scope, async tx => {
    const workspace = await tx.$queryRaw<{ semesterNames: string[] }[]>`SELECT "semesterNames" FROM "AcademicWorkspace" WHERE "institutionId" = ${scope.institutionId}`;
    const names = workspace[0]?.semesterNames.map(n => n.trim()) ?? [];
    if (!names.length || names.some(n => !n) || new Set(names).size !== names.length) throw conflict("Ask the Institutional Admin to configure valid, distinct semester names first.");
    if (await tx.academicSession.findFirst({ where: { OR: [{ name: data.name }, { startYear: data.startYear, endYear: data.endYear }] } })) throw conflict("That session name or year range already exists.");
    const session = await tx.academicSession.create({ data });
    for (const [index, name] of names.entries()) {
      const slot = await tx.semesterSlot.upsert({ where: { institutionId_name: { institutionId: scope.institutionId, name } }, create: { name, sequence: index + 1 }, update: { sequence: index + 1 } });
      await tx.semester.create({ data: { academicSessionId: session.id, semesterSlotId: slot.id, name, sequence: index + 1 } });
    }
    return session;
  });
}
export async function activateAcademicSession(scope: AcademicContext, id: string) {
  assertDapu(scope);
  return withAcademicPeriod(scope, async tx => {
    await editableSession(tx, id);
    const r = await academicReadiness({ ...scope, db: tx }, id);
    if (!r.canActivateSession) throw conflict(r.activeSession ? `${r.activeSession.name} is already active. Complete it first.` : "Session activation requires valid institutional setup and generated semester records.");
    const activated = await tx.academicSession.update({ where: { id }, data: { isCurrent: true, isActive: true, activatedAt: new Date() } });
    await syncAllFacultyAdvisorStateInTransaction(tx);
    return activated;
  });
}
export async function completeAcademicSession(scope: AcademicContext, id: string) {
  assertDapu(scope);
  return withAcademicPeriod(scope, async tx => {
    const previous = await tx.academicSession.findUnique({where:{id}});
    if (previous?.completedAt) return previous;
    const session = await editableSession(tx, id);
    if (!session.isCurrent) throw conflict("Only the active session can be completed.");
    if (session.semesters.some(s => s.isCurrent)) throw conflict("Deactivate the active semester before completing this session.");
    await closePeriodOperations(tx, scope, id);
    const completed = await tx.academicSession.update({ where: { id }, data: { isCurrent: false, isActive: false, completedAt: new Date() } });
    await syncAllFacultyAdvisorStateInTransaction(tx);
    await tx.academicOperationChange.create({data:{academicSessionId:id,kind:"LIFECYCLE",entityKey:id,action:"COMPLETE_SESSION",reason:"Academic session completed",actorUserId:scope.userId}});
    return completed;
  });
}
export async function saveCurriculumAssignments(scope: AcademicContext, sessionId: string, input: { level: number; curriculumId: string }[]) {
  assertDapu(scope);
  return withAcademicPeriod(scope, async tx => {
    const session = await editableSession(tx, sessionId);
    if (session.assignmentsLockedAt) throw conflict("Assignments are locked after the first semester activation to preserve academic records. A controlled curriculum transition is required.");
    const r = await academicReadiness({ ...scope, db: tx }, sessionId);
    if (new Set(input.map(a => a.level)).size !== input.length || input.some(a => !r.levels.includes(a.level))) throw badRequest("Choose distinct levels from your institution's academic structure.");
    for (const item of input) {
      if (!item.curriculumId) { await tx.curriculumAssignment.deleteMany({ where: { academicSessionId: sessionId, level: item.level } }); continue; }
      const c = await tx.curriculum.findUnique({ where: { id: item.curriculumId } });
      if (!c || c.status !== "PUBLISHED" || !c.publishedAt || !c.isActive || c.programmeId) throw badRequest("Choose a published institutional curriculum version.");
      await tx.curriculumAssignment.upsert({ where: { institutionId_academicSessionId_level: { institutionId: scope.institutionId, academicSessionId: sessionId, level: item.level } }, create: { academicSessionId: sessionId, level: item.level, curriculumId: c.id, assignedByUserId: scope.userId }, update: { curriculumId: c.id, assignedByUserId: scope.userId } });
    }
    const saved = await academicReadiness({ ...scope, db: tx }, sessionId);
    const invalid = saved.coverage.filter(c => input.some(a => a.level === c.level && a.curriculumId) && !c.valid);
    if (invalid.length) throw badRequest(invalid.flatMap(c => c.problems).slice(0, 12).join("\n"));
    return { assigned: saved.coverage.filter(c => c.valid).length, total: saved.levels.length };
  });
}
export async function configureSemesterDates(scope: AcademicContext, id: string, start: string, end: string, expectedUpdatedAt: string) {
  assertDapu(scope);
  const startDate = calendarDate(start), endDate = calendarDate(end);
  assertDateRange(startDate, endDate);
  return withAcademicPeriod(scope, async tx => {
    const semester = await tx.semester.findUnique({ where: { id } });
    if (!semester) throw notFound("Semester not found.");
    const session = await editableSession(tx, semester.academicSessionId);
    if (!semesterDatesWithinSession(startDate, endDate, session)) throw badRequest("Semester dates must fall within the parent academic session's configured start and end years.");
    if (semester.updatedAt.toISOString() !== expectedUpdatedAt) throw conflict("Semester dates changed since you opened this form. Refresh and review the latest dates.");
    const overlap = await tx.semester.findFirst({ where: { id: { not: id }, startDate: { lte: endDate }, endDate: { gte: startDate } }, include: { academicSession: true } });
    if (overlap) throw conflict(`These dates overlap ${overlap.name} of ${overlap.academicSession.name}.`);
    return tx.semester.update({ where: { id }, data: { startDate, endDate } });
  });
}
export async function changeSemesterActivation(scope: AcademicContext, id: string, activate: boolean) {
  assertDapu(scope);
  return withAcademicPeriod(scope, async tx => {
    const semester = await tx.semester.findUnique({ where: { id } });
    if (!semester) throw notFound("Semester not found.");
    const session = await editableSession(tx, semester.academicSessionId);
    if (!session.isCurrent) throw conflict("Activate the parent academic session first.");
    if (activate) {
      if (semester.completedAt) throw conflict("Completed semesters cannot be reactivated.");
      const r = await academicReadiness({ ...scope, db: tx }, session.id, id);
      if (!r.canActivateSemester) throw conflict(`Semester activation unavailable. ${r.missing.filter(m => !m.startsWith("Activate a semester")).slice(0, 12).join(" ")}`);
      await tx.academicSession.update({ where: { id: session.id }, data: { assignmentsLockedAt: session.assignmentsLockedAt ?? new Date() } });
    } else if (!semester.isCurrent) throw conflict("This semester is already inactive.");
    return tx.semester.update({ where: { id }, data: activate ? { isCurrent: true, isActive: true, activatedAt: semester.activatedAt ?? new Date(), deactivatedAt: null } : { isCurrent: false, deactivatedAt: new Date() } });
  });
}
