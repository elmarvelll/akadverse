// src/services/e-learning/level-advisory/appointments.service.ts
//
// Level advisers (roles plan, phase 6): a HOD appoints approved lecturers of their department to advise one
// Programme + Level per Academic Session. Several advisers may share a level and its student list; a lecturer
// advises one level per session, and a HOD can never also be an adviser. LevelAdvisorAssignment is the single
// source of truth; FacultyProfile.isLevelAdviser / levelAdvisorId / levelAdviserOf are derived from it (for the
// CURRENT session) by syncFacultyAdvisorState, inside the same transaction. When a level loses its last adviser,
// registrations waiting for an adviser move to the HOD, marked "No level adviser".

import type { HodProfile } from "@/generated/prisma-elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { appointableLecturerIds, fullName, resolveIdentities } from "@/services/e-learning/shared/identity";
import { syncFacultyAdvisorState } from "@/services/e-learning/shared/level-advisor-state";
import { assertProgrammeLevel, levelsOfProgrammes } from "@/services/e-learning/shared/levels";

/**
 * After an adviser leaves a level: if nobody advises it any more, registrations still waiting for an adviser go to
 * the HOD, marked "No level adviser". Run inside the transaction that removed the adviser. Returns how many moved.
 */
export async function routeToHodIfNoAdviser(tx: Pick<AcademicTransaction, "levelAdvisorAssignment" | "studentProfile" | "courseRegistration">, programmeId: string, level: number, academicSessionId: string) {
  const remaining = await tx.levelAdvisorAssignment.count({ where: { programmeId, level, academicSessionId } });
  if (remaining > 0) return 0;
  const students = await tx.studentProfile.findMany({ where: { programmeId, level }, select: { userId: true } });
  if (!students.length) return 0;
  const { count } = await tx.courseRegistration.updateMany({
    where: { studentUserId: { in: students.map((student) => student.userId) }, academicSessionId, status: "PENDING_LEVEL_ADVISOR" },
    data: { status: "PENDING_HOD", noLevelAdviser: true },
  });
  return count;
}

// Add a level adviser to one Programme + Level + Session. Every id is re-validated against the HOD's real scope;
// nothing from the browser is trusted. Adding someone who already advises this level changes nothing.
export async function assignOrChangeLevelAdvisor(scope: AcademicScope,
  hod: HodProfile,
  p: { programmeId: string; level: number; academicSessionId: string; facultyUserId: string }
) {
  if (!Number.isInteger(p.level) || p.level < 100 || p.level > 700 || p.level % 100 !== 0) throw badRequest("Choose a level, for example 100 or 200.");
  const [programme, session, faculty, isHod] = await Promise.all([
    scope.db.programme.findUnique({ where: { id: p.programmeId } }),
    scope.db.academicSession.findUnique({ where: { id: p.academicSessionId } }),
    scope.db.facultyProfile.findUnique({ where: { userId: p.facultyUserId } }),
    scope.db.hodProfile.findUnique({ where: { userId: p.facultyUserId }, select: { id: true } }),
  ]);
  if (!programme || programme.departmentId !== hod.departmentId) throw forbidden("That programme isn't in your department.");
  assertProgrammeLevel(programme, p.level);
  if (!session) throw badRequest("That academic session doesn't exist.");
  if (!faculty || faculty.departmentId !== hod.departmentId) throw badRequest("Choose a lecturer from your department.");
  if (isHod) throw conflict("A HOD can't also be a level adviser. Choose another lecturer.");
  if (!(await appointableLecturerIds(scope.institutionId, [faculty.userId])).has(faculty.userId)) throw badRequest("Choose an approved lecturer from your department.");

  const key = { programmeId: p.programmeId, level: p.level, academicSessionId: p.academicSessionId };
  try {
    return await scope.db.$transaction(async (tx) => {
      const existing = await tx.levelAdvisorAssignment.findFirst({ where: { ...key, facultyUserId: faculty.userId } });
      if (existing) return { assignmentId: existing.id, changed: false as const };

      // A lecturer advises one level per session (also unique in the database).
      const other = await tx.levelAdvisorAssignment.findFirst({
        where: { facultyUserId: faculty.userId, academicSessionId: p.academicSessionId },
        include: { programme: { select: { name: true } } },
      });
      if (other) throw conflict(`That lecturer already advises ${other.programme.name} ${other.level} Level in this session. Remove them there first.`);

      const assignment = await tx.levelAdvisorAssignment.create({ data: { ...key, facultyUserId: faculty.userId, createdByUserId: hod.userId } });
      await tx.levelAdvisorAssignmentChange.create({
        data: { assignmentId: assignment.id, fromFacultyUserId: null, toFacultyUserId: faculty.userId, changedByUserId: hod.userId },
      });
      await syncFacultyAdvisorState(tx, faculty.userId);
      return { assignmentId: assignment.id, changed: true as const };
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("That lecturer was just appointed elsewhere. Refresh and try again.");
    throw e;
  }
}
export const addLevelAdvisor = assignOrChangeLevelAdvisor;

// Everything the HOD page needs, scoped to the HOD's own department, in a fixed number of queries.
// A "context" is Programme + Level in one session. Levels come from what actually exists
// (course structures, enrolled students, existing assignments) — no invented levels.
export async function listAdvisorContexts(scope: AcademicScope, hod: HodProfile, sessionId?: string, filter: { programmeId?: string; level?: number } = {}) {
  const [department, sessions, programmes] = await Promise.all([
    scope.db.department.findUniqueOrThrow({ where: { id: hod.departmentId }, select: { name: true } }),
    scope.db.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true } }),
    scope.db.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true, durationYears: true } }),
  ]);
  const session = sessions.find((s) => s.id === sessionId) ?? sessions.find((s) => s.isCurrent) ?? sessions[0] ?? null;
  const programmeIds = programmes.map((p) => p.id);
  // Every level the department's programmes have (from their years), for "appoint for another level".
  const allLevels = levelsOfProgrammes(programmes);
  if (!session || programmeIds.length === 0) return { department, session, sessions, programmes, faculty: [], contexts: [], levels: [] as number[], allLevels, totalContexts: 0 };

  const [assignments, structureLevels, students, facultyProfiles] = await Promise.all([
    scope.db.levelAdvisorAssignment.findMany({
      where: { academicSessionId: session.id, programmeId: { in: programmeIds } },
      include: { changes: { orderBy: { changedAt: "desc" }, take: 5 } },
    }),
    scope.db.curriculumCourse.findMany({
      where: { OR: [{ curriculum: { academicSessionId: session.id, programmeId: { in: programmeIds }, status: { notIn: ["ARCHIVED", "DRAFT"] } } }, { programmeId: { in: programmeIds }, curriculum: { assignments: { some: { academicSessionId: session.id } } }, isActive: true }] },
      select: { level: true, programmeId: true, curriculum: { select: { programmeId: true } } },
    }),
    scope.db.studentProfile.groupBy({ by: ["programmeId", "level"], where: { programmeId: { in: programmeIds } } }),
    scope.db.facultyProfile.findMany({ where: { departmentId: hod.departmentId }, select: { userId: true } }),
  ]);
  // Only approved lecturers who aren't HOD can be appointed (roles plan, phases 5 and 6).
  const [approved, hods] = await Promise.all([
    appointableLecturerIds(scope.institutionId, facultyProfiles.map((f) => f.userId)),
    scope.db.hodProfile.findMany({ where: { userId: { in: facultyProfiles.map((f) => f.userId) } }, select: { userId: true } }),
  ]);
  const hodIds = new Set(hods.map((h) => h.userId));
  const eligible = facultyProfiles.filter((f) => approved.has(f.userId) && !hodIds.has(f.userId));

  const ids = new Set<string>([...facultyProfiles.map((f) => f.userId)]);
  for (const a of assignments) for (const c of a.changes) { ids.add(c.toFacultyUserId); if (c.fromFacultyUserId) ids.add(c.fromFacultyUserId); }
  const names = await resolveIdentities([...ids]);
  const nameOf = (id: string | null) => (id ? fullName(names.get(id)) : "—");

  const contexts = new Map<string, { programmeId: string; level: number; sources: Set<string> }>();
  const touch = (programmeId: string, level: number, source: string) => {
    const k = `${programmeId}|${level}`;
    const c = contexts.get(k) ?? { programmeId, level, sources: new Set<string>() };
    c.sources.add(source);
    contexts.set(k, c);
  };
  for (const s of structureLevels) { const programmeId = s.programmeId ?? s.curriculum.programmeId; if (programmeId) touch(programmeId, s.level, "Has a course structure"); }
  for (const s of students) if (s.programmeId) touch(s.programmeId, s.level, "Has students");
  for (const a of assignments) touch(a.programmeId, a.level, "Has an assignment");

  const byKey = new Map<string, typeof assignments>();
  for (const a of assignments) byKey.set(`${a.programmeId}|${a.level}`, [...(byKey.get(`${a.programmeId}|${a.level}`) ?? []), a]);
  const progById = new Map(programmes.map((p) => [p.id, p]));
  const rows = [...contexts.values()]
    .sort((a, b) => (progById.get(a.programmeId)!.name.localeCompare(progById.get(b.programmeId)!.name)) || a.level - b.level)
    .map((c) => {
      const list = byKey.get(`${c.programmeId}|${c.level}`) ?? [];
      return {
        key: `${c.programmeId}|${c.level}`,
        programme: progById.get(c.programmeId)!,
        level: c.level,
        sources: [...c.sources],
        advisers: list
          .map((a) => ({ id: a.id, facultyUserId: a.facultyUserId, facultyName: nameOf(a.facultyUserId), updatedAt: a.updatedAt, history: a.changes.map((h) => ({ from: nameOf(h.fromFacultyUserId), to: nameOf(h.toFacultyUserId), at: h.changedAt })) }))
          .sort((x, y) => x.facultyName.localeCompare(y.facultyName)),
      };
    });

  // Filters apply to the department-scoped rows above, so they can only narrow, never widen, what a HOD sees.
  // The level options come from all of the department's contexts in this session, not just the filtered ones.
  const levels = [...new Set(rows.map((r) => r.level))].sort((a, b) => a - b);
  const shown = rows.filter((r) => (!filter.programmeId || r.programme.id === filter.programmeId) && (!filter.level || r.level === filter.level));

  return {
    department,
    session,
    sessions,
    programmes,
    faculty: eligible.map((f) => ({ userId: f.userId, name: nameOf(f.userId) })).sort((a, b) => a.name.localeCompare(b.name)),
    contexts: shown,
    levels,
    allLevels,
    totalContexts: rows.length,
  };
}

// Remove only this department-scoped adviser relationship. Lecturer identity/course roles stay intact.
export async function unassignLevelAdvisor(scope: AcademicScope, hod: HodProfile, assignmentId: string, expectedFacultyUserId: string) {
  return scope.db.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "LevelAdvisorAssignment" WHERE "id" = ${assignmentId} AND "institutionId" = ${scope.institutionId} FOR UPDATE`;
    const assignment = await tx.levelAdvisorAssignment.findUnique({ where: { id: assignmentId }, include: { programme: true } });
    if (!assignment) throw notFound("That adviser assignment doesn't exist.");
    if (assignment.programme.departmentId !== hod.departmentId) throw forbidden("That adviser assignment isn't in your department.");
    if (assignment.facultyUserId !== expectedFacultyUserId) throw conflict("This adviser changed since you opened the page. Refresh before unassigning.");
    await tx.facultyProfile.updateMany({ where: { levelAdvisorId: assignment.id }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } });
    await tx.levelAdvisorAssignment.delete({ where: { id: assignment.id } });
    await syncFacultyAdvisorState(tx, assignment.facultyUserId);
    // The last adviser of the level: students already waiting go to the HOD.
    const movedToHod = await routeToHodIfNoAdviser(tx, assignment.programmeId, assignment.level, assignment.academicSessionId);
    return { unassigned: true, movedToHod };
  });
}

// ---------------------------------------------------------------------------
// "Keep last year's advisers" (roles plan, phase 6). The previous session is the one just before the target
// session by name ("2025/2026" before "2026/2027"). Each of its assignments in the HOD's department carries over
// unless the lecturer is now a HOD, has left the department, isn't an approved lecturer, or already advises a
// level in the target session. The preview changes nothing; apply re-checks everything and saves in one go.
// ---------------------------------------------------------------------------
type CarryReason = "now HOD" | "left the department" | "not an approved lecturer" | "already advising this session";

async function carryOverPlan(scope: AcademicScope, hod: HodProfile, academicSessionId: string) {
  const sessions = await scope.db.academicSession.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  const index = sessions.findIndex((s) => s.id === academicSessionId);
  if (index < 0) throw badRequest("That academic session doesn't exist.");
  const target = sessions[index];
  const previous = index > 0 ? sessions[index - 1] : null;
  if (!previous) return { target, previous: null, carry: [], blocked: [], emptyLevels: [] };

  const [lastYear, thisYear, programmes] = await Promise.all([
    scope.db.levelAdvisorAssignment.findMany({ where: { academicSessionId: previous.id, programme: { departmentId: hod.departmentId } }, include: { programme: { select: { name: true, code: true } } } }),
    scope.db.levelAdvisorAssignment.findMany({ where: { academicSessionId: target.id }, select: { facultyUserId: true, programmeId: true, level: true } }),
    scope.db.programme.findMany({ where: { departmentId: hod.departmentId }, select: { id: true, name: true, code: true } }),
  ]);
  const userIds = [...new Set(lastYear.map((a) => a.facultyUserId))];
  const [profiles, hods, approved, identities] = await Promise.all([
    scope.db.facultyProfile.findMany({ where: { userId: { in: userIds } }, select: { userId: true, departmentId: true } }),
    scope.db.hodProfile.findMany({ where: { userId: { in: userIds } }, select: { userId: true } }),
    appointableLecturerIds(scope.institutionId, userIds),
    resolveIdentities(userIds),
  ]);
  const departmentOf = new Map(profiles.map((p) => [p.userId, p.departmentId]));
  const hodIds = new Set(hods.map((h) => h.userId));
  const busy = new Set(thisYear.map((a) => a.facultyUserId));

  const carry: { programmeId: string; programme: string; level: number; facultyUserId: string; facultyName: string }[] = [];
  const blocked: { programme: string; level: number; facultyName: string; reason: CarryReason }[] = [];
  for (const a of lastYear) {
    const row = { programme: `${a.programme.name} (${a.programme.code})`, level: a.level, facultyName: fullName(identities.get(a.facultyUserId)) };
    const reason: CarryReason | null = hodIds.has(a.facultyUserId)
      ? "now HOD"
      : departmentOf.get(a.facultyUserId) !== hod.departmentId
        ? "left the department"
        : !approved.has(a.facultyUserId)
          ? "not an approved lecturer"
          : busy.has(a.facultyUserId)
            ? "already advising this session"
            : null;
    if (reason) blocked.push({ ...row, reason });
    else carry.push({ ...row, programmeId: a.programmeId, facultyUserId: a.facultyUserId });
  }

  // Levels that had an adviser last year and will have none this year even after carrying over.
  const covered = new Set([...thisYear, ...carry].map((a) => `${a.programmeId}|${a.level}`));
  const programmeName = new Map(programmes.map((p) => [p.id, `${p.name} (${p.code})`]));
  const emptyLevels = [...new Set(lastYear.map((a) => `${a.programmeId}|${a.level}`))]
    .filter((key) => !covered.has(key))
    .map((key) => {
      const [programmeId, level] = key.split("|");
      return { programmeId, programme: programmeName.get(programmeId) ?? "Programme", level: Number(level) };
    });
  const byPlace = (x: { programme: string; level: number }, y: { programme: string; level: number }) => x.programme.localeCompare(y.programme) || x.level - y.level;
  return { target, previous, carry: carry.sort(byPlace), blocked: blocked.sort(byPlace), emptyLevels: emptyLevels.sort(byPlace) };
}

export async function previewCarryOver(scope: AcademicScope, hod: HodProfile, academicSessionId: string) {
  return carryOverPlan(scope, hod, academicSessionId);
}

export async function applyCarryOver(scope: AcademicScope, hod: HodProfile, academicSessionId: string) {
  const plan = await carryOverPlan(scope, hod, academicSessionId);
  if (!plan.previous) throw badRequest("There's no earlier session to copy advisers from.");
  if (!plan.carry.length) return { carried: 0, skipped: plan.blocked.length };
  try {
    await scope.db.$transaction(async (tx) => {
      for (const item of plan.carry) {
        const assignment = await tx.levelAdvisorAssignment.create({
          data: { programmeId: item.programmeId, level: item.level, academicSessionId: plan.target.id, facultyUserId: item.facultyUserId, createdByUserId: hod.userId },
        });
        await tx.levelAdvisorAssignmentChange.create({ data: { assignmentId: assignment.id, fromFacultyUserId: null, toFacultyUserId: item.facultyUserId, changedByUserId: hod.userId } });
        await syncFacultyAdvisorState(tx, item.facultyUserId);
      }
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("Someone changed the advisers for this session at the same time. Refresh and try again.");
    throw e;
  }
  return { carried: plan.carry.length, skipped: plan.blocked.length };
}
