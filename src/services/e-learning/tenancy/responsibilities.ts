// src/services/e-learning/tenancy/responsibilities.ts
//
// HOD and DAPU are responsibilities on a lecturer account, not roles anyone signs up with. The account's role stays
// "faculty". DAPU appoints HODs (a HodProfile in the lecturer's school) and the institution admin chooses DAPU (a
// DapuProfile); that makes the session act as "hod" or "dapu", so those areas and every check on them keep working.
// Taking the responsibility away turns the same account back into a lecturer on its next request. Nobody is both.
// Accounts still stored with an old role keep it until they are converted: "hod" by scripts/backfills/hod-responsibility.ts,
// "dapu" when the admin uploads a staff list that has them (services/institutions/school-admin/staff-import.service.ts).

import type { Role } from "@prisma/client";
// The guarded client with the school in the query, rather than scopeAcademicDatabase(): database.ts asks this file
// for the acting role, so importing it back would make a cycle. This only reads.
import { elearningDb } from "@/lib/database/elearning";

export interface RoleSource {
  id: string;
  role: Role;
  institutionMembership: { institutionId: string; isActive: boolean; staffStatus: string } | null;
}

/** The role a session acts as: "dapu" or "hod" for an approved, active lecturer who was given it in their own school, otherwise the account's role. */
export async function sessionRole(user: RoleSource): Promise<Role> {
  const membership = user.institutionMembership;
  if (user.role !== "faculty" || !membership?.isActive || membership.staffStatus !== "APPROVED") return user.role;
  const mine = { where: { userId: user.id, institutionId: membership.institutionId }, select: { id: true } };
  const [dapu, hod] = await Promise.all([elearningDb.dapuProfile.findFirst(mine), elearningDb.hodProfile.findFirst(mine)]);
  return dapu ? "dapu" : hod ? "hod" : user.role;
}

/** The accounts holding DAPU at a school. Whoever uses them still checks that the account is active and approved. */
export async function dapuUserIds(institutionId: string): Promise<string[]> {
  return (await elearningDb.dapuProfile.findMany({ where: { institutionId }, select: { userId: true } })).map((row) => row.userId);
}

/** Core database filter for the DAPU of a school: lecturers who hold it, and accounts from when DAPU was a role. */
export async function isDapu(institutionId: string) {
  return { OR: [{ role: "dapu" as const }, { role: "faculty" as const, id: { in: await dapuUserIds(institutionId) } }] };
}

/** Staff whose approval is still pending or was refused can't use anything staff-only. */
export function staffAwaitingApproval(user: Pick<RoleSource, "role" | "institutionMembership">): boolean {
  if (!["faculty", "hod", "dapu"].includes(user.role)) return false;
  return !!user.institutionMembership && user.institutionMembership.staffStatus !== "APPROVED";
}
