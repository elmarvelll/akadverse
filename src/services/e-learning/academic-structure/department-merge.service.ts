// src/services/e-learning/academic-structure/department-merge.service.ts
//
// Merging one department into another (roles plan, phase 7).
//   1. The institution admin starts it: which department goes ("from") and which stays ("into").
//   2. DAPU chooses the merged department's HOD from the approved lecturers of either department. Only then does it
//      complete, in one transaction: existing results of the departing department keep its name (Result.
//      departmentName), its programmes, students, lecturers and courses move to the kept department, both old HOD
//      appointments end and the chosen lecturer becomes HOD, and the emptied department is removed.
// The admin may cancel while it waits. Every step is audited. Nothing else is deleted.

import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit, type AuditEntry } from "@/services/audit/record-audit";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { appointableLecturerIds, fullName, notifyUsers, resolveIdentities } from "@/services/e-learning/shared/identity";
import { syncFacultyAdvisorState } from "@/services/e-learning/shared/level-advisor-state";
import { routeToHodIfNoAdviser } from "@/services/e-learning/level-advisory/appointments.service";

type Actor = AcademicScope & { userId: string };
const text = (value: unknown) => (typeof value === "string" ? value : "");
const liveAdvising = (userId: string) => ({ facultyUserId: userId, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } });

async function audit(actor: Actor, actorRole: AuditEntry["actorRole"], action: string, mergeId: string, after: NonNullable<AuditEntry["after"]>) {
  await prisma.$transaction((tx) => recordAudit(tx, { actorId: actor.userId, actorRole, institutionId: actor.institutionId, action, targetType: "DepartmentMerge", targetId: mergeId, after }));
}

/** Programme names that exist in both departments (a department can't have two programmes with one name). */
async function clashingProgrammes(db: Pick<AcademicTransaction, "programme">, fromId: string, intoId: string) {
  const [from, into] = await Promise.all([
    db.programme.findMany({ where: { departmentId: fromId }, select: { name: true } }),
    db.programme.findMany({ where: { departmentId: intoId }, select: { name: true } }),
  ]);
  const kept = new Set(into.map((p) => p.name.toLowerCase()));
  return from.filter((p) => kept.has(p.name.toLowerCase())).map((p) => p.name);
}

/** The institution admin starts a merge: { fromDepartmentId, intoDepartmentId }. */
export async function startDepartmentMerge(admin: Actor, input: Record<string, unknown>) {
  const fromId = text(input.fromDepartmentId);
  const intoId = text(input.intoDepartmentId);
  if (!fromId || !intoId) throw badRequest("Choose the department that will close and the one it joins.");
  if (fromId === intoId) throw badRequest("Choose two different departments.");
  const [from, into] = await Promise.all([
    admin.db.department.findUnique({ where: { id: fromId }, select: { id: true, name: true } }),
    admin.db.department.findUnique({ where: { id: intoId }, select: { id: true, name: true } }),
  ]);
  if (!from || !into) throw notFound("One of those departments doesn't exist.");
  const open = await admin.db.departmentMerge.findFirst({
    where: { status: "WAITING_FOR_HOD", OR: [{ fromDepartmentId: { in: [fromId, intoId] } }, { intoDepartmentId: { in: [fromId, intoId] } }] },
    select: { id: true },
  });
  if (open) throw conflict("One of these departments is already in a merge that's waiting for DAPU. Finish or cancel that first.");
  const clashes = await clashingProgrammes(admin.db, fromId, intoId);
  if (clashes.length) throw conflict(`Both departments have a programme called ${clashes.join(", ")}. Rename one first, then merge.`);

  const merge = await admin.db.departmentMerge.create({
    data: { fromDepartmentId: fromId, fromDepartmentName: from.name, intoDepartmentId: intoId, intoDepartmentName: into.name, startedByAdminId: admin.userId },
  });
  await audit(admin, "institution_admin", "DEPARTMENT_MERGE_STARTED", merge.id, { from: from.name, into: into.name });
  const dapus = await admin.db.dapuProfile.findMany({ select: { userId: true } });
  await notifyUsers(dapus.map((d) => d.userId), {
    type: "DEPARTMENT_MERGE", title: "Choose a HOD to finish a department merge",
    message: `${from.name} is merging into ${into.name}. Choose the merged department's HOD to complete it.`, link: "/dapu/e-learning/hods",
  });
  return merge;
}

/** The institution admin cancels a merge that's still waiting: { mergeId }. */
export async function cancelDepartmentMerge(admin: Actor, input: Record<string, unknown>) {
  const mergeId = text(input.mergeId);
  const { count } = await admin.db.departmentMerge.updateMany({ where: { id: mergeId, status: "WAITING_FOR_HOD" }, data: { status: "CANCELLED", decidedByUserId: null, decidedAt: new Date() } });
  if (count !== 1) throw conflict("That merge isn't waiting any more. Refresh to see where it is.");
  await audit(admin, "institution_admin", "DEPARTMENT_MERGE_CANCELLED", mergeId, {});
  return { cancelled: mergeId };
}

/** Merges of this school, newest first, with the lecturers DAPU may choose as HOD for those still waiting. */
export async function listDepartmentMerges(scope: AcademicScope, options: { waitingOnly?: boolean } = {}) {
  const merges = await scope.db.departmentMerge.findMany({ ...(options.waitingOnly ? { where: { status: "WAITING_FOR_HOD" } } : {}), orderBy: { createdAt: "desc" }, take: 20 });
  const waiting = merges.filter((m) => m.status === "WAITING_FOR_HOD");
  const departmentIds = [...new Set(waiting.flatMap((m) => [m.fromDepartmentId, m.intoDepartmentId].filter((id): id is string => !!id)))];
  const profiles = departmentIds.length ? await scope.db.facultyProfile.findMany({ where: { departmentId: { in: departmentIds } }, select: { userId: true, departmentId: true } }) : [];
  const userIds = profiles.map((p) => p.userId);
  const [approved, hods, advising, identities] = await Promise.all([
    appointableLecturerIds(scope.institutionId, userIds),
    userIds.length ? scope.db.hodProfile.findMany({ where: { userId: { in: userIds } }, select: { userId: true, departmentId: true } }) : [],
    userIds.length ? scope.db.levelAdvisorAssignment.findMany({ where: { facultyUserId: { in: userIds }, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } }, select: { facultyUserId: true } }) : [],
    resolveIdentities([...userIds, ...merges.flatMap((m) => (m.hodUserId ? [m.hodUserId] : []))]),
  ]);
  const hodOf = new Map(hods.map((h) => [h.userId, h.departmentId]));
  const advisers = new Set(advising.map((a) => a.facultyUserId));
  return merges.map((m) => ({
    id: m.id, status: m.status, from: m.fromDepartmentName, into: m.intoDepartmentName, createdAt: m.createdAt, decidedAt: m.decidedAt,
    hodName: m.hodUserId ? fullName(identities.get(m.hodUserId)) : null,
    candidates: m.status !== "WAITING_FOR_HOD" ? [] : profiles
      .filter((p) => (p.departmentId === m.fromDepartmentId || p.departmentId === m.intoDepartmentId) && approved.has(p.userId))
      // A HOD of a third department can't take on this one too.
      .filter((p) => !hodOf.has(p.userId) || hodOf.get(p.userId) === m.fromDepartmentId || hodOf.get(p.userId) === m.intoDepartmentId)
      .map((p) => ({ userId: p.userId, name: fullName(identities.get(p.userId)), department: p.departmentId === m.fromDepartmentId ? m.fromDepartmentName : m.intoDepartmentName, isHod: hodOf.has(p.userId), isAdviser: advisers.has(p.userId) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

/** DAPU completes a merge by choosing its HOD: { mergeId, hodUserId, confirmEndAdviser? }. */
export async function completeDepartmentMerge(dapu: Actor, input: Record<string, unknown>) {
  const mergeId = text(input.mergeId);
  const hodUserId = text(input.hodUserId);
  if (!mergeId || !hodUserId) throw badRequest("Choose the lecturer who will be HOD of the merged department.");
  if (!(await appointableLecturerIds(dapu.institutionId, [hodUserId])).has(hodUserId)) throw badRequest("Choose an approved lecturer of one of the two departments.");

  const result = await dapu.db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "DepartmentMerge" WHERE "id" = ${mergeId} AND "institutionId" = ${dapu.institutionId} FOR UPDATE`;
    const merge = await tx.departmentMerge.findUnique({ where: { id: mergeId } });
    if (!merge) throw notFound("That merge doesn't exist.");
    if (merge.status !== "WAITING_FOR_HOD" || !merge.fromDepartmentId) throw conflict("That merge isn't waiting any more. Refresh to see where it is.");
    const fromId = merge.fromDepartmentId;
    const intoId = merge.intoDepartmentId;
    await tx.$queryRaw`SELECT "id" FROM "Department" WHERE "id" IN (${fromId}, ${intoId}) AND "institutionId" = ${dapu.institutionId} FOR UPDATE`;

    const profile = await tx.facultyProfile.findUnique({ where: { userId: hodUserId }, select: { departmentId: true } });
    if (!profile || (profile.departmentId !== fromId && profile.departmentId !== intoId)) throw badRequest(`Choose an approved lecturer of ${merge.fromDepartmentName} or ${merge.intoDepartmentName}.`);
    const otherHod = await tx.hodProfile.findUnique({ where: { userId: hodUserId }, select: { departmentId: true } });
    if (otherHod && otherHod.departmentId !== fromId && otherHod.departmentId !== intoId) throw conflict("That lecturer is HOD of another department. Remove them there first.");
    const clashes = await clashingProgrammes(tx, fromId, intoId);
    if (clashes.length) throw conflict(`Both departments now have a programme called ${clashes.join(", ")}. Ask your institution admin to rename one first.`);

    // Never HOD and adviser at once: as with appointing a HOD, DAPU confirms ending the adviser role.
    const advising = await tx.levelAdvisorAssignment.findMany({ where: liveAdvising(hodUserId), select: { id: true, programmeId: true, level: true, academicSessionId: true } });
    if (advising.length && input.confirmEndAdviser !== true) throw conflict("That lecturer is a level adviser. Making them HOD ends that role. Confirm to continue.");

    // Old results keep the old department's name (results already published have their name stored).
    const renamedResults = await tx.result.updateMany({ where: { departmentName: null, course: { departmentId: fromId } }, data: { departmentName: merge.fromDepartmentName } });
    const moved = {
      programmes: (await tx.programme.updateMany({ where: { departmentId: fromId }, data: { departmentId: intoId } })).count,
      students: (await tx.studentProfile.updateMany({ where: { departmentId: fromId }, data: { departmentId: intoId } })).count,
      lecturers: (await tx.facultyProfile.updateMany({ where: { departmentId: fromId }, data: { departmentId: intoId } })).count,
      staffList: (await tx.staffRecord.updateMany({ where: { departmentId: fromId }, data: { departmentId: intoId } })).count,
      courses: (await tx.course.updateMany({ where: { departmentId: fromId }, data: { departmentId: intoId } })).count,
    };

    if (advising.length) {
      await tx.facultyProfile.updateMany({ where: { levelAdvisorId: { in: advising.map((a) => a.id) } }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } });
      await tx.levelAdvisorAssignment.deleteMany({ where: { id: { in: advising.map((a) => a.id) } } });
      await syncFacultyAdvisorState(tx, hodUserId);
      for (const a of advising) await routeToHodIfNoAdviser(tx, a.programmeId, a.level, a.academicSessionId);
    }
    const endedHods = await tx.hodProfile.findMany({ where: { departmentId: { in: [fromId, intoId] } }, select: { userId: true } });
    await tx.hodProfile.deleteMany({ where: { departmentId: { in: [fromId, intoId] } } });
    await tx.hodProfile.create({ data: { userId: hodUserId, departmentId: intoId } });

    // Earlier merges that ended in the departing department now point at the kept one; their names stay as recorded.
    await tx.departmentMerge.updateMany({ where: { intoDepartmentId: fromId, NOT: { id: mergeId } }, data: { intoDepartmentId: intoId } });
    await tx.departmentMerge.update({ where: { id: mergeId }, data: { status: "COMPLETED", hodUserId, decidedByUserId: dapu.userId, decidedAt: new Date() } });
    await tx.department.delete({ where: { id: fromId } });
    return { merge, moved, renamedResults: renamedResults.count, endedHods: endedHods.map((h) => h.userId), endedAdviserRoles: advising.length };
  });

  await audit(dapu, "dapu", "DEPARTMENT_MERGE_COMPLETED", mergeId, {
    from: result.merge.fromDepartmentName, into: result.merge.intoDepartmentName, hodUserId, endedHods: result.endedHods, ...result.moved, resultsKeepingOldName: result.renamedResults,
  });
  await notifyUsers([hodUserId], {
    type: "HOD_APPOINTED", title: "You're HOD of the merged department",
    message: `${result.merge.fromDepartmentName} has merged into ${result.merge.intoDepartmentName}, and DAPU chose you as its HOD.`, link: "/hod/e-learning",
  });
  return { completed: mergeId, ...result.moved, endedAdviserRoles: result.endedAdviserRoles };
}
