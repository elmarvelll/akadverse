// The institution admin's notifications: every change recorded at their school since they joined, newest first. Each
// stays until this admin clears it. Clearing hides it for them only: the audit log keeps everything.
import { prisma } from "@/lib/database/prisma";
import { badRequest, notFound } from "@/lib/service-error";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { AUDIT_ROW, inPlainWords } from "./audit-log.service";

/** How many recorded changes the list shows at once; older ones move up as these are cleared. */
export const NOTIFICATIONS_SHOWN = 100;

export interface NotificationItem { id: string; title: string; detail: string | null; who: string | null; at: string }
/** `count` is the number on the bell: everything not cleared, except what this admin did themselves. */
export interface NotificationList { items: NotificationItem[]; count: number; more: boolean }

export async function listNotifications(admin: SchoolAdmin): Promise<NotificationList> {
  const [membership, cleared] = await Promise.all([
    prisma.institutionMembership.findUniqueOrThrow({ where: { userId: admin.userId }, select: { createdAt: true, notificationsClearedAt: true } }),
    prisma.clearedNotification.findMany({ where: { userId: admin.userId }, select: { itemId: true } }),
  ]);
  const where = {
    institutionId: admin.institutionId, id: { notIn: cleared.map((row) => row.itemId) },
    createdAt: membership.notificationsClearedAt ? { gt: membership.notificationsClearedAt } : { gte: membership.createdAt },
  };
  const [rows, byOthers] = await Promise.all([
    prisma.adminActionLog.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: NOTIFICATIONS_SHOWN + 1, select: AUDIT_ROW }),
    prisma.adminActionLog.count({ where: { ...where, adminId: { not: admin.userId } } }),
  ]);
  const shown = rows.slice(0, NOTIFICATIONS_SHOWN);
  const changes = await inPlainWords(admin, shown);
  return {
    items: changes.map(({ id, what, detail, who, at }, index) => ({ id, title: what, detail, who: shown[index].adminId === admin.userId ? "You" : who, at })),
    count: byOthers,
    more: rows.length > NOTIFICATIONS_SHOWN,
  };
}

/** Clears one notification. */
export async function clearNotification(admin: SchoolAdmin, itemId: string) {
  if (!(await prisma.adminActionLog.count({ where: { id: itemId, institutionId: admin.institutionId } }))) throw notFound("Notification not found.");
  await prisma.clearedNotification.createMany({ data: [{ userId: admin.userId, itemId }], skipDuplicates: true });
}

/** Clears everything up to `before`, the newest one the admin was shown, so one that arrived since then stays. */
export async function clearNotifications(admin: SchoolAdmin, before: string) {
  const asked = new Date(before);
  if (Number.isNaN(asked.getTime())) throw badRequest("Refresh the page and try again.");
  const upTo = new Date(Math.min(asked.getTime(), Date.now()));
  await prisma.$transaction([
    prisma.institutionMembership.updateMany({ where: { userId: admin.userId, OR: [{ notificationsClearedAt: null }, { notificationsClearedAt: { lt: upTo } }] }, data: { notificationsClearedAt: upTo } }),
    // The time above hides these now, so their own rows aren't needed.
    prisma.clearedNotification.deleteMany({ where: { userId: admin.userId, clearedAt: { lte: upTo } } }),
  ]);
}
