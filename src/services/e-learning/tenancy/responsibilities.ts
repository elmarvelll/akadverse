// src/services/e-learning/tenancy/responsibilities.ts
//
// HOD is a responsibility on a lecturer account, not a role (roles plan, phase 5). The account's role stays
// "faculty"; DAPU's appointment (a HodProfile in the lecturer's school) makes the session act as "hod", so the HOD
// area and every HOD check keep working. Removing the appointment turns the same account back into a lecturer on
// its next request. Accounts still stored with the old "hod" role keep it until scripts/backfills/hod-responsibility.ts
// converts them.

import type { Role } from "@prisma/client";
// The guarded client with the school in the query, rather than scopeAcademicDatabase(): database.ts asks this file
// for the acting role, so importing it back would make a cycle. This only reads.
import { elearningDb } from "@/lib/database/elearning";

export interface RoleSource {
  id: string;
  role: Role;
  institutionMembership: { institutionId: string; isActive: boolean; staffStatus: string } | null;
}

/** True when an approved, active lecturer holds a HOD appointment in their own school. */
export async function holdsHodAppointment(user: RoleSource): Promise<boolean> {
  const membership = user.institutionMembership;
  if (user.role !== "faculty" || !membership?.isActive || membership.staffStatus !== "APPROVED") return false;
  const appointment = await elearningDb.hodProfile.findFirst({ where: { userId: user.id, institutionId: membership.institutionId }, select: { id: true } });
  return !!appointment;
}

/** The role a session acts as: "hod" for an appointed lecturer, otherwise the account's role. */
export async function sessionRole(user: RoleSource): Promise<Role> {
  return (await holdsHodAppointment(user)) ? "hod" : user.role;
}

/** Staff whose approval is still pending or was refused can't use anything staff-only. */
export function staffAwaitingApproval(user: Pick<RoleSource, "role" | "institutionMembership">): boolean {
  if (!["faculty", "hod", "dapu"].includes(user.role)) return false;
  return !!user.institutionMembership && user.institutionMembership.staffStatus !== "APPROVED";
}
