import { prisma } from "@/lib/database/prisma";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "@/services/marketplace/notifications/notification.service";
import type { Prisma } from "@prisma/client";
import { DAPU_APPLICATION_REVIEW } from "@/lib/notifications/dapu";
import { isDapu } from "@/services/e-learning/tenancy/responsibilities";
import { delegatedDapuAccess } from "./dapu-delegations";

// One category for actionable DAPU applications. No calendar/deadline events.
export { DAPU_APPLICATION_REVIEW } from "@/lib/notifications/dapu";
const inbox = (institutionId: string) => ({ institutionId, type: DAPU_APPLICATION_REVIEW });

const authorizedDapu = async (institutionId: string): Promise<Prisma.UserWhereInput> => ({
  ...await isDapu(institutionId), disabledAt: null,
  institutionMembership: { is: {
    institutionId, requestedRole: { in: ["faculty", "dapu"] }, isActive: true,
    staffStatus: "APPROVED", emailVerifiedAt: { not: null },
    institution: { is: { isActive: true, isApproved: true, elearningEnabled: true } },
  } },
});

/** Every approved DAPU of this school has the same review role. This helper
 * does not create notifications: a real application transition must call the
 * shared transactional writer, using its own durable transition identifier. */
export async function resolveDapuNotificationRecipients(institutionId: string): Promise<string[]> {
  const rows = await prisma.user.findMany({ where: await authorizedDapu(institutionId), select: { id: true } });
  return rows.map(row => row.id);
}

/** Rechecked while a stream is open, without rereading the academic setup. */
export async function canReceiveDapuNotifications(userId: string, institutionId: string): Promise<boolean> {
  if (await prisma.user.findFirst({ where: { id: userId, ...await authorizedDapu(institutionId) }, select: { id: true } })) return true;
  return !!await delegatedDapuAccess(userId, institutionId);
}

export function dapuNotifications(userId: string, institutionId: string) {
  return listNotifications(userId, "ELEARNING", 30, inbox(institutionId));
}

export async function readDapuNotifications(userId: string, institutionId: string, id?: string) {
  if (id) await markNotificationRead(userId, id, "ELEARNING", inbox(institutionId));
  else await markAllNotificationsRead(userId, "ELEARNING", inbox(institutionId));
}
