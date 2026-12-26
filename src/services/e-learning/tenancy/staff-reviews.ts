// src/services/e-learning/tenancy/staff-reviews.ts
//
// The academic facts a staff approval needs (roles plan, phase 5), read on the applicant's own school's client:
// which department a lecturer joined, and who (if anyone) is that department's HOD. Sign-up and approval happen
// before or outside a member's E-Learning request, so the school is always passed in from the Core membership.

import { scopeAcademicDatabase } from "./database";

export async function lecturerDepartments(institutionId: string, userIds: string[]) {
  if (!userIds.length) return new Map<string, { id: string; name: string; code: string }>();
  const profiles = await scopeAcademicDatabase(institutionId).facultyProfile.findMany({
    where: { userId: { in: userIds } }, select: { userId: true, department: { select: { id: true, name: true, code: true } } },
  });
  return new Map(profiles.map((profile) => [profile.userId, profile.department]));
}

/** Department ID -> HOD's user ID, for the departments given (all of the school's when omitted). */
export async function departmentHods(institutionId: string, departmentIds?: string[]) {
  const rows = await scopeAcademicDatabase(institutionId).hodProfile.findMany({
    where: departmentIds ? { departmentId: { in: departmentIds } } : {}, select: { departmentId: true, userId: true },
  });
  return new Map(rows.map((row) => [row.departmentId, row.userId]));
}

/** The department a HOD heads, or null. */
export async function hodDepartment(institutionId: string, userId: string) {
  const row = await scopeAcademicDatabase(institutionId).hodProfile.findUnique({ where: { userId }, select: { department: { select: { id: true, name: true, code: true } } } });
  return row?.department ?? null;
}
