import { getTimeFrame } from "../shared/timeframes";
// src/services/e-learning/course-registration/hod-approvals.service.ts
//
// HOD — Course Registration approvals (AGENTS.md §23), scoped to the HOD's own department.
//
// PENDING_HOD -> APPROVED (or REJECTED). The HOD's approval is FINAL:
// Student -> Level Adviser -> HOD -> APPROVED (then history / My Learning). There is no DAPU step —
// DAPU only controls the registration period — and no HOD registration period: the HOD may review
// at any time, regardless of whether registration is still open.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { forbidden, notFound } from "@/lib/service-error";
import { resolveIdentities, fullName, notifyUsers } from "@/services/e-learning/shared/identity";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import type { HodProfile } from "@/generated/prisma-elearning";

async function departmentStudentUserIds(scope: AcademicScope, departmentId: string) {
  const students = await scope.db.studentProfile.findMany({ where: { departmentId }, select: { userId: true, matricNumber: true } });
  return students;
}

export async function getPendingRegistrationApprovals(scope: AcademicScope, hod: HodProfile, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) return [];

  const students = await departmentStudentUserIds(scope, hod.departmentId);
  const studentUserIds = students.map((s) => s.userId);
  if (studentUserIds.length === 0) return [];

  const registrations = await scope.db.courseRegistration.findMany({
    where: {
      studentUserId: { in: studentUserIds },
      academicSessionId: academicContext.session.id,
      semesterId: academicContext.semester.id,
      status: "PENDING_HOD",
    },
    include: { items: { include: { course: true } } },
  });

  const identities = await resolveIdentities([...registrations.map((r) => r.studentUserId), ...registrations.flatMap((r) => (r.adviserDecidedByUserId ? [r.adviserDecidedByUserId] : []))]);
  const matricByUserId = new Map(students.map((s) => [s.userId, s.matricNumber]));

  return registrations.map((r) => ({
    ...r,
    studentName: fullName(identities.get(r.studentUserId)),
    matricNumber: matricByUserId.get(r.studentUserId) ?? null,
    // Who approved it at the adviser step; null when it came straight to the HOD (noLevelAdviser).
    adviserDecidedByName: r.adviserDecidedByUserId ? fullName(identities.get(r.adviserDecidedByUserId)) : null,
  }));
}

/**
 * Levels of the HOD's department that have students but no level adviser in the current session (roles plan,
 * phase 6), with how many registrations from each are waiting on the HOD. Shown as a warning with a link to
 * appoint an adviser.
 */
export async function levelsWithoutAdviser(scope: AcademicScope, hod: HodProfile, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session) return [];
  const sessionId = academicContext.session.id;
  const [students, assignments] = await Promise.all([
    scope.db.studentProfile.findMany({ where: { departmentId: hod.departmentId, programmeId: { not: null } }, select: { userId: true, programmeId: true, level: true } }),
    scope.db.levelAdvisorAssignment.findMany({ where: { academicSessionId: sessionId, programme: { departmentId: hod.departmentId } }, select: { programmeId: true, level: true } }),
  ]);
  const advised = new Set(assignments.map((a) => `${a.programmeId}|${a.level}`));
  const groups = new Map<string, { programmeId: string; level: number; userIds: string[] }>();
  for (const st of students) {
    const key = `${st.programmeId}|${st.level}`;
    if (advised.has(key)) continue;
    const group = groups.get(key) ?? { programmeId: st.programmeId!, level: st.level, userIds: [] };
    group.userIds.push(st.userId);
    groups.set(key, group);
  }
  if (!groups.size) return [];
  const [programmes, waiting] = await Promise.all([
    scope.db.programme.findMany({ where: { id: { in: [...new Set([...groups.values()].map((g) => g.programmeId))] } }, select: { id: true, name: true, code: true } }),
    scope.db.courseRegistration.findMany({
      where: { academicSessionId: sessionId, status: "PENDING_HOD", noLevelAdviser: true, studentUserId: { in: [...groups.values()].flatMap((g) => g.userIds) } },
      select: { studentUserId: true },
    }),
  ]);
  const name = new Map(programmes.map((p) => [p.id, `${p.name} (${p.code})`]));
  const waitingUsers = new Set(waiting.map((w) => w.studentUserId));
  return [...groups.values()]
    .map((g) => ({ programmeId: g.programmeId, programme: name.get(g.programmeId) ?? "Programme", level: g.level, students: g.userIds.length, waiting: g.userIds.filter((id) => waitingUsers.has(id)).length }))
    .sort((a, b) => a.programme.localeCompare(b.programme) || a.level - b.level);
}

async function assertRegistrationInScope(scope: AcademicScope, hod: HodProfile, registrationId: string) {
  const registration = await scope.db.courseRegistration.findUnique({ where: { id: registrationId } });
  if (!registration) throw notFound("Registration not found.");
  if (registration.status !== "PENDING_HOD") throw forbidden("This registration isn't awaiting HOD approval.");

  const student = await scope.db.studentProfile.findUnique({ where: { userId: registration.studentUserId } });
  if (!student || student.departmentId !== hod.departmentId) throw forbidden("This student isn't in your department.");
  if ((await getTimeFrame({...scope,role:"hod"},"COURSE_REGISTRATION_APPROVAL",registration.academicSessionId,registration.semesterId)).phase !== "ACTIVE") throw forbidden("Registration approvals are closed.");
  return registration;
}

export async function approveRegistration(scope: AcademicScope, hod: HodProfile, registrationId: string) {
  const registration = await assertRegistrationInScope(scope, hod, registrationId);
  const { count } = await scope.db.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_HOD" }, data: { status: "APPROVED", decidedAt: new Date(), hodDecidedByUserId: hod.userId } });
  if (count !== 1) throw forbidden("This registration was just updated by someone else.");
  await notifyUsers([registration.studentUserId], {
    type: "REGISTRATION_APPROVED",
    title: "Course registration approved",
    message: "Your course registration has been approved. Your registered courses are now under My Courses.",
    link: "/student/e-learning/my-learning",
  });
}

export async function rejectRegistration(scope: AcademicScope, hod: HodProfile, registrationId: string, note: string | null) {
  const registration = await assertRegistrationInScope(scope, hod, registrationId);
  const { count } = await scope.db.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_HOD" }, data: { status: "REJECTED", decidedAt: new Date(), decisionNote: note, hodDecidedByUserId: hod.userId } });
  if (count !== 1) throw forbidden("This registration was just updated by someone else.");
  await notifyUsers([registration.studentUserId], {
    type: "REGISTRATION_REJECTED",
    title: "Course registration rejected",
    message: `Your course registration was rejected by the HOD${note ? `: ${note}` : "."}`,
    link: "/student/e-learning/course-control/registration-status",
  });
}
