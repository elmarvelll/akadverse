// src/services/e-learning/hod-appointments/hod-appointments.service.ts
//
// DAPU appoints and removes HODs (roles plan, phase 5). A HOD is an approved lecturer of the department, given the
// responsibility; nobody signs up as HOD. One HOD per department and one department per HOD (both unique in the
// database). A lecturer who advises a level this session is warned about first: appointing them ends that adviser
// role, because nobody can be HOD and level adviser at once. Removing a HOD leaves the account a lecturer.
// Level advisers stay when the HOD changes, and the new HOD sees the department's pending approvals as they are.

import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { syncFacultyAdvisorState } from "@/services/e-learning/shared/level-advisor-state";
import { routeToHodIfNoAdviser } from "@/services/e-learning/level-advisory/appointments.service";
import { appointableLecturerIds, fullName, resolveIdentities } from "@/services/e-learning/shared/identity";

type Dapu = AcademicScope & { userId: string };
const isUnique = (error: unknown) => (error as { code?: string } | null)?.code === "P2002";

const approvedLecturers = appointableLecturerIds;

/** Advising in the current session or a later one (earlier sessions are history and stay). */
export const liveAdvising = (userId: string) => ({ facultyUserId: userId, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } });

/** Every department with its HOD (if any) and the approved lecturers who could be appointed. */
export async function listDepartmentHods(dapu: Dapu) {
  const [departments, hods, lecturers] = await Promise.all([
    dapu.db.department.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }], select: { id: true, name: true, code: true, college: { select: { name: true } } } }),
    dapu.db.hodProfile.findMany({ select: { userId: true, departmentId: true, createdAt: true } }),
    dapu.db.facultyProfile.findMany({ select: { userId: true, departmentId: true } }),
  ]);
  const approved = await approvedLecturers(dapu.institutionId, lecturers.map((row) => row.userId));
  const people = await resolveIdentities([...hods.map((row) => row.userId), ...approved]);
  const advising = await dapu.db.levelAdvisorAssignment.findMany({ where: { facultyUserId: { in: [...approved] }, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } }, select: { facultyUserId: true, level: true, programme: { select: { code: true } } } });
  const hodUsers = new Set(hods.map((row) => row.userId));
  return departments.map((department) => {
    const hod = hods.find((row) => row.departmentId === department.id);
    return {
      ...department,
      hod: hod ? { userId: hod.userId, name: fullName(people.get(hod.userId)), email: people.get(hod.userId)?.email ?? "", since: hod.createdAt } : null,
      candidates: lecturers
        .filter((row) => row.departmentId === department.id && approved.has(row.userId) && !hodUsers.has(row.userId))
        .map((row) => ({
          userId: row.userId, name: fullName(people.get(row.userId)), email: people.get(row.userId)?.email ?? "",
          advises: advising.filter((item) => item.facultyUserId === row.userId).map((item) => `${item.programme.code} ${item.level} level`),
        })),
    };
  });
}

/** { departmentId, userId, confirmEndAdviser? } */
export async function appointHod(dapu: Dapu, input: Record<string, unknown>) {
  const departmentId = typeof input.departmentId === "string" ? input.departmentId : "";
  const userId = typeof input.userId === "string" ? input.userId : "";
  if (!departmentId || !userId) throw badRequest("Choose the department and the lecturer to appoint.");
  const department = await dapu.db.department.findUnique({ where: { id: departmentId }, select: { id: true, name: true } });
  if (!department) throw notFound("Department not found.");
  const profile = await dapu.db.facultyProfile.findUnique({ where: { userId }, select: { departmentId: true } });
  if (!profile || profile.departmentId !== departmentId || !(await approvedLecturers(dapu.institutionId, [userId])).has(userId)) {
    throw badRequest(`Choose an approved lecturer of ${department.name}.`);
  }

  const advising = await dapu.db.levelAdvisorAssignment.findMany({ where: liveAdvising(userId), select: { id: true, level: true, programme: { select: { code: true } } } });
  if (advising.length && input.confirmEndAdviser !== true) {
    // The page shows this warning before asking; the server refuses until DAPU has confirmed it.
    throw conflict(`This lecturer is a level adviser (${advising.map((item) => `${item.programme.code} ${item.level} level`).join(", ")}). Appointing them HOD ends that role. Confirm to continue.`);
  }

  try {
    await dapu.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "Department" WHERE "id" = ${departmentId} AND "institutionId" = ${dapu.institutionId} FOR UPDATE`;
      // The institution admin takes the same lock to make a lecturer DAPU, so nobody ends up both.
      await tx.$queryRaw`SELECT "id" FROM "FacultyProfile" WHERE "userId" = ${userId} AND "institutionId" = ${dapu.institutionId} FOR UPDATE`;
      if (await tx.dapuProfile.findUnique({ where: { userId }, select: { id: true } })) throw conflict("This lecturer is DAPU, so they can't be HOD too. Choose another lecturer.");
      if (await tx.hodProfile.findUnique({ where: { departmentId }, select: { id: true } })) throw conflict(`${department.name} already has a HOD. Remove them first.`);
      if (await tx.hodProfile.findUnique({ where: { userId }, select: { id: true } })) throw conflict("This lecturer is already HOD of another department.");
      // Ends the adviser role first (never both), keeping earlier sessions as history.
      const ended = await tx.levelAdvisorAssignment.findMany({ where: liveAdvising(userId), select: { id: true, programmeId: true, level: true, academicSessionId: true } });
      if (ended.length) {
        await tx.facultyProfile.updateMany({ where: { levelAdvisorId: { in: ended.map((item) => item.id) } }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } });
        await tx.levelAdvisorAssignment.deleteMany({ where: { id: { in: ended.map((item) => item.id) } } });
        await syncFacultyAdvisorState(tx, userId);
        // A level left with no adviser sends its waiting registrations to the HOD (roles plan, phase 6).
        for (const item of ended) await routeToHodIfNoAdviser(tx, item.programmeId, item.level, item.academicSessionId);
      }
      await tx.hodProfile.create({ data: { userId, departmentId } });
    });
  } catch (error) {
    if (isUnique(error)) throw conflict("This department or lecturer changed since you opened the page. Refresh and try again.");
    throw error;
  }
  await prisma.$transaction((tx) => recordAudit(tx, {
    actorId: dapu.userId, actorRole: "dapu", institutionId: dapu.institutionId, action: "HOD_APPOINTED", targetType: "User", targetId: userId,
    after: { departmentId, endedAdviserAssignments: advising.map((item) => item.id) },
  }));
  return { appointed: userId, departmentId, endedAdviserRoles: advising.length };
}

/** { departmentId, expectedUserId } — removes the department's HOD; the account stays a lecturer. */
export async function removeHod(dapu: Dapu, input: Record<string, unknown>) {
  const departmentId = typeof input.departmentId === "string" ? input.departmentId : "";
  const expectedUserId = typeof input.expectedUserId === "string" ? input.expectedUserId : "";
  const hod = await dapu.db.hodProfile.findUnique({ where: { departmentId }, select: { id: true, userId: true } });
  if (!hod) throw notFound("This department has no HOD.");
  if (!expectedUserId) throw badRequest("Identify the HOD appointment being removed.");
  if (expectedUserId && hod.userId !== expectedUserId) throw conflict("The HOD changed since you opened the page. Refresh and try again.");
  const removed = await dapu.db.hodProfile.deleteMany({ where: { id: hod.id, userId: hod.userId } });
  if (removed.count !== 1) throw conflict("The HOD changed since you opened the page. Refresh and try again.");
  await prisma.$transaction(async tx => {
    // Legacy HOD accounts are normal lecturers after removal too; fresh authorization rejects stale HOD tokens.
    await tx.user.updateMany({ where: { id: hod.userId, role: "hod", institutionMembership: { is: { institutionId: dapu.institutionId } } }, data: { role: "faculty" } });
    await recordAudit(tx, { actorId: dapu.userId, actorRole: "dapu", institutionId: dapu.institutionId, action: "HOD_REMOVED", targetType: "User", targetId: hod.userId, before: { departmentId } });
  });
  return { removed: hod.userId, departmentId };
}
