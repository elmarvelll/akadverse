// src/services/marketplace/notifications/notification.service.ts
//
// The single writer for the Notification model — every server-side action
// anywhere in the app that needs to notify a user calls createNotification
// (or notifyAdmins for admin-scope fan-out) rather than touching
// prisma.notification directly. Persists to the DB first (source of
// truth), then publishes to the SSE broadcaster so an already-open
// connection updates immediately. See
// src/app/api/marketplace/notifications/stream/route.ts and
// sse-broadcaster.ts.

import { createHash } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { publish } from "@/services/marketplace/notifications/sse-broadcaster";
import { Prisma, type NotificationScope } from "@prisma/client";

export interface CreateNotificationInput {
  recipientId: string;
  institutionId?: string;
  scope?: NotificationScope;
  type: string;
  title: string;
  message: string;
  targetUrl?: string;
  orderId?: string;
  businessId?: string;
}

export interface NotificationDto {
  id: string;
  scope: NotificationScope;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  orderId: string | null;
  businessId: string | null;
  createdAt: string;
}

function toDto(row: {
  id: string;
  scope: NotificationScope;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  orderId: string | null;
  businessId: string | null;
  createdAt: Date;
}): NotificationDto {
  return {
    id: row.id,
    scope: row.scope,
    type: row.type,
    title: row.title,
    message: row.message,
    read: row.read,
    link: row.link,
    orderId: row.orderId,
    businessId: row.businessId,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function createNotification(input: CreateNotificationInput): Promise<NotificationDto> {
  const row = await prisma.notification.create({
    data: {
      userId: input.recipientId,
      institutionId: input.institutionId,
      scope: input.scope ?? "MARKETPLACE",
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.targetUrl,
      orderId: input.orderId,
      businessId: input.businessId,
    },
  });
  const dto = toDto(row);
  publish(input.recipientId, dto);
  return dto;
}

/** Bounded bulk fan-out: persist each batch before waking recipient streams. */
export async function createNotifications(inputs: CreateNotificationInput[]): Promise<void> {
  for (let offset=0; offset<inputs.length; offset+=500) {
    const rows=await prisma.notification.createManyAndReturn({data:inputs.slice(offset,offset+500).map(input=>({userId:input.recipientId,institutionId:input.institutionId,scope:input.scope??"MARKETPLACE",type:input.type,title:input.title,message:input.message,link:input.targetUrl,orderId:input.orderId,businessId:input.businessId}))});
    for(const row of rows)publish(row.userId,toDto(row));
  }
}

// Fan-out helper for admin-scope events (new business registration,
// verification request, deliverer application) — every active super
// admin gets their own Notification row so each admin's own
// read/unread state is independent.
export async function notifyAdmins(input: Omit<CreateNotificationInput, "recipientId" | "scope">): Promise<void> {
  const admins = await prisma.user.findMany({ where: { role: "super_admin", disabledAt: null }, select: { id: true } });
  await Promise.all(admins.map((admin) => createNotification({ ...input, recipientId: admin.id, scope: "ADMIN" })));
}

export interface InboxFilter { institutionId?: string; type?: string }

export async function listNotifications(userId: string, scope: NotificationScope, limit = 30, filter: InboxFilter = {}) {
  const where = Prisma.sql`"userId" = ${userId} AND "scope" = ${scope}::"NotificationScope"
    ${filter.institutionId !== undefined ? Prisma.sql`AND "institutionId" = ${filter.institutionId}` : Prisma.empty}
    ${filter.type !== undefined ? Prisma.sql`AND "type" = ${filter.type}` : Prisma.empty}`;
  // One PostgreSQL statement gives rows and the exact total unread count from
  // the same MVCC snapshot. Both subqueries retain their own indexed filters;
  // never materialize every historical notification to produce a 30-row inbox.
  const [snapshot] = await prisma.$queryRaw<{ notifications: NotificationDto[]; unreadCount: number; asOf: string }[]>(Prisma.sql`
    SELECT COALESCE((SELECT json_agg(recent ORDER BY recent."createdAt" DESC, recent.id DESC)
      FROM (SELECT id, scope, type, title, message, read, link, "orderId", "businessId",
        to_char("createdAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"
        FROM "Notification" WHERE ${where}
        ORDER BY "Notification"."createdAt" DESC, id DESC LIMIT ${Math.min(100, Math.max(1, Math.trunc(limit)))}) recent), '[]'::json) AS notifications,
      (SELECT count(*)::int FROM "Notification" WHERE ${where} AND read = false) AS "unreadCount",
      to_char(statement_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS "asOf"
  `);
  return snapshot;
}

export async function markNotificationRead(userId: string, notificationId: string, scope?: NotificationScope, filter: InboxFilter = {}): Promise<void> {
  // Scoped to userId too, not just the id — a user must never be able to
  // mark someone else's notification as read by guessing its id.
  const { count } = await prisma.notification.updateMany({ where: { id: notificationId, userId, read: false, ...(scope ? { scope } : {}), ...filter }, data: { read: true } });
  if (count) publish(userId, { scope, ...filter });
}

export async function markAllNotificationsRead(userId: string, scope: NotificationScope, filter: InboxFilter = {}): Promise<void> {
  const { count } = await prisma.notification.updateMany({ where: { userId, scope, ...filter, read: false }, data: { read: true } });
  if (count) publish(userId, { scope, ...filter });
}

// Persist an idempotent in-app notification inside the caller's transaction.
// SSE is intentionally left to the next read: publishing before commit could
// expose a notification for a transaction that later rolls back.
export async function createTransactionalNotification(
  tx: import("@/services/marketplace/order/shared/db").Db,
  key: string,
  input: CreateNotificationInput,
): Promise<void> {
  const id = createHash("sha256").update(key).digest("hex");
  await tx.notification.upsert({ where: { id }, update: {}, create: {
    id, userId: input.recipientId, institutionId: input.institutionId, scope: input.scope ?? "MARKETPLACE", type: input.type,
    title: input.title, message: input.message, link: input.targetUrl, orderId: input.orderId, businessId: input.businessId,
  } });
}
