// The institution admin's notifications: staff waiting for them, then every change recorded at their school since they
// joined, newest first. Each stays until this admin clears it. Clearing hides it for them only: the audit log and the
// approvals list keep everything. A waiting sign-up also goes once anybody decides it.
import { prisma } from "@/lib/database/prisma";
import { badRequest, notFound } from "@/lib/service-error";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { listPendingStaff } from "@/services/institutions/staff-approval/staff-approval.service";
import { AUDIT_ROW, inPlainWords } from "./audit-log.service";

/** How many recorded changes the list shows at once; older ones move up as these are cleared. */
export const NOTIFICATIONS_SHOWN = 100;
const STAFF = "staff:";

export interface NotificationItem { id: string; kind: "staff" | "change"; title: string; detail: string | null; who: string | null; at: string }
/** `count` is the number on the bell: everything not cleared, except what this admin did themselves. */
export interface NotificationList { items: NotificationItem[]; count: number; more: boolean }

const waitingFor = async (admin: SchoolAdmin) =>
  (await listPendingStaff({ kind: "admin", userId: admin.userId, institutionId: admin.institutionId })).pending.filter((row) => row.canDecide);

export async function listNotifications(admin: SchoolAdmin): Promise<NotificationList> {
  const [membership, cleared, pending] = await Promise.all([
    prisma.institutionMembership.findUniqueOrThrow({ where: { userId: admin.userId }, select: { createdAt: true, notificationsClearedAt: true } }),
    prisma.clearedNotification.findMany({ where: { userId: admin.userId }, select: { itemId: true } }),
    waitingFor(admin),
  ]);
  const hidden = cleared.map((row) => row.itemId);
  const where = {
    institutionId: admin.institutionId, id: { notIn: hidden.filter((id) => !id.startsWith(STAFF)) },
    createdAt: membership.notificationsClearedAt ? { gt: membership.notificationsClearedAt } : { gte: membership.createdAt },
  };
  const [rows, byOthers] = await Promise.all([
    prisma.adminActionLog.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: NOTIFICATIONS_SHOWN + 1, select: AUDIT_ROW }),
    prisma.adminActionLog.count({ where: { ...where, adminId: { not: admin.userId } } }),
  ]);
  const shown = rows.slice(0, NOTIFICATIONS_SHOWN);
  const changes = await inPlainWords(admin, shown);
  const staff = pending.filter((row) => !hidden.includes(STAFF + row.userId)).reverse();
  return {
    items: [
      ...staff.map(({ userId, user, createdAt }) => ({
        id: STAFF + userId, kind: "staff" as const, title: `${user.firstName} ${user.lastName} is waiting for approval`,
        detail: null, who: user.role === "dapu" ? "DAPU" : "Lecturer", at: createdAt.toISOString(),
      })),
      ...changes.map(({ id, what, detail, who, at }, index) => ({ id, kind: "change" as const, title: what, detail, who: shown[index].adminId === admin.userId ? "You" : who, at })),
    ],
    count: staff.length + byOthers,
    more: rows.length > NOTIFICATIONS_SHOWN,
  };
}

/** Clears one notification. */
export async function clearNotification(admin: SchoolAdmin, itemId: string) {
  const known = itemId.startsWith(STAFF)
    ? await prisma.institutionMembership.count({ where: { userId: itemId.slice(STAFF.length), institutionId: admin.institutionId } })
    : await prisma.adminActionLog.count({ where: { id: itemId, institutionId: admin.institutionId } });
  if (!known) throw notFound("Notification not found.");
  await prisma.clearedNotification.createMany({ data: [{ userId: admin.userId, itemId }], skipDuplicates: true });
}

/** Clears everything up to `before`, the newest one the admin was shown, so one that arrived since then stays. */
export async function clearNotifications(admin: SchoolAdmin, before: string) {
  const asked = new Date(before);
  if (Number.isNaN(asked.getTime())) throw badRequest("Refresh the page and try again.");
  const upTo = new Date(Math.min(asked.getTime(), Date.now()));
  // Waiting staff are cleared one by one, not by time: an older sign-up can start waiting for the admin later, when
  // its department loses its HOD.
  const staff = (await waitingFor(admin)).filter((row) => row.createdAt <= upTo);
  await prisma.$transaction([
    prisma.clearedNotification.createMany({ data: staff.map((row) => ({ userId: admin.userId, itemId: STAFF + row.userId })), skipDuplicates: true }),
    prisma.institutionMembership.updateMany({ where: { userId: admin.userId, OR: [{ notificationsClearedAt: null }, { notificationsClearedAt: { lt: upTo } }] }, data: { notificationsClearedAt: upTo } }),
    // The time above hides these now, so their own rows aren't needed.
    prisma.clearedNotification.deleteMany({ where: { userId: admin.userId, clearedAt: { lte: upTo }, NOT: { itemId: { startsWith: STAFF } } } }),
  ]);
}
