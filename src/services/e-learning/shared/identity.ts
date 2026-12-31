// src/services/e-learning/shared/identity.ts
//
// The one place E-Learning code is allowed to import the Marketplace/Core
// Prisma client (`prisma` from src/lib/database/prisma.ts) — a genuine identity
// lookup, exactly the exception AGENTS.md §35/§36 carves out ("Application
// code can resolve the identity when necessary"). Every E-Learning table
// stores a Core `User.id` (`studentUserId`, `facultyUserId`, etc.) rather
// than a name, so anywhere the UI needs to *show* a name, it resolves it
// here instead of duplicating name data into the E-Learning database.
//
// No other src/services/e-learning/** file should import "@/lib/database/prisma"
// directly — go through this module so the cross-database boundary stays
// in one, obvious place.

import { createNotifications } from "@/services/marketplace/notifications/notification.service";
import { prisma } from "@/lib/database/prisma";
import { dapuUserIds, isDapu } from "@/services/e-learning/tenancy/responsibilities";

export interface ResolvedIdentity {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export async function resolveIdentity(userId: string): Promise<ResolvedIdentity | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, firstName: true, lastName: true, email: true },
  });
  return user;
}

// Batch form — used whenever a page needs to label a list of rows (e.g.
// each course's assigned lecturer) instead of resolving one id at a time.
export async function resolveIdentities(userIds: string[]): Promise<Map<string, ResolvedIdentity>> {
  const uniqueIds = [...new Set(userIds)];
  if (uniqueIds.length === 0) return new Map();

  const users = await prisma.user.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true, firstName: true, lastName: true, email: true },
  });
  return new Map(users.map((user) => [user.id, user]));
}

export function fullName(identity: ResolvedIdentity | null | undefined): string {
  return identity ? `${identity.firstName} ${identity.lastName}` : "Unknown";
}

// ---------------------------------------------------------------------------
// Notifications — the existing Core `Notification` table (no second
// notification system). Lives here because it is the one module allowed to
// touch the Core client. Best-effort by design: a failed notification must
// never roll back or block an academic decision that already committed.
// ---------------------------------------------------------------------------
export async function notifyUsers(userIds: string[], n: { type: string; title: string; message: string; link?: string }, institutionId?: string) {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;
  try {
    await createNotifications(ids.map(recipientId=>({recipientId,institutionId,scope:"ELEARNING",type:n.type,title:n.title,message:n.message,targetUrl:n.link})));
  } catch (error) {
    console.error("[elearning] notification failed", error);
  }
}

/** Of these users, the approved, active lecturers of the school (roles plan, phases 5 and 6). */
export async function approvedLecturerIds(institutionId: string, userIds: string[]): Promise<Set<string>> {
  if (!userIds.length) return new Set<string>();
  const rows = await prisma.user.findMany({
    where: { id: { in: userIds }, role: "faculty", disabledAt: null, institutionMembership: { is: { institutionId, isActive: true, staffStatus: "APPROVED" } } },
    select: { id: true },
  });
  return new Set(rows.map((row) => row.id));
}

/** Of these users, the approved lecturers who can be made HOD or level adviser: nobody holds one of those and DAPU. */
export async function appointableLecturerIds(institutionId: string, userIds: string[]): Promise<Set<string>> {
  const [approved, dapu] = await Promise.all([approvedLecturerIds(institutionId, userIds), dapuUserIds(institutionId)]);
  for (const id of dapu) approved.delete(id);
  return approved;
}

/** Paginated identity search restricted to already department-scoped eligible profile IDs. */
export async function searchApprovedLecturers(institutionId: string, userIds: string[], search: string, page: number, take = 10) {
  const words = search.trim().slice(0, 100).split(/\s+/).filter(Boolean);
  const where = { id: { in: userIds }, role: "faculty" as const, disabledAt: null, institutionMembership: { is: { institutionId, isActive: true, staffStatus: "APPROVED" as const, emailVerifiedAt: { not: null } } }, AND: words.map(word => ({ OR: [{ firstName: { contains: word, mode: "insensitive" as const } }, { lastName: { contains: word, mode: "insensitive" as const } }, { email: { contains: word, mode: "insensitive" as const } }] })) };
  const [total, rows] = await Promise.all([prisma.user.count({ where }), prisma.user.findMany({ where, select: { id: true, firstName: true, lastName: true, email: true }, orderBy: [{ lastName: "asc" }, { firstName: "asc" }, { id: "asc" }], take, skip: (page - 1) * take })]);
  return { total, rows };
}

/** Deliver through the shared Core notification inbox to verified members of this institution only. */
export async function notifyInstitutionAcademics(institutionId: string, audience: string, notification: Parameters<typeof notifyUsers>[1], recipientIds?:string[]) {
  try {
  const roles: import("@prisma/client").Role[] = (audience === 'ALL' ? ['student','faculty','hod','dapu'] : ['HOD','FACULTY'].includes(audience) ? ['faculty','hod'] : [audience.toLowerCase()]) as import("@prisma/client").Role[];
  const who = audience === 'DAPU' ? await isDapu(institutionId) : { role: { in: roles } };
  const members = await prisma.institutionMembership.findMany({where:{institutionId,isActive:true,emailVerifiedAt:{not:null},OR:[{user:{role:"student"}},{staffStatus:"APPROVED"}],user:{disabledAt:null,...who}},select:{userId:true}});
  const ids=members.map(m=>m.userId);
  await notifyUsers(recipientIds ? ids.filter(id=>recipientIds.includes(id)) : ids,notification,institutionId);
  } catch(error) { console.error("Academic notification lookup failed",error instanceof Error?error.name:"Unknown"); }
}
