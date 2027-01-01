// Existing routes keep their API/event contract while sharing the same bounded
// PostgreSQL synchronization and connection cleanup as the academic inbox.
import type { NotificationScope } from "@prisma/client";
import { listNotifications } from "./notification.service";
import { snapshotStreamResponse } from "./snapshot-stream";

export function notificationStreamResponse(request: Request, userId: string, scope: NotificationScope = "MARKETPLACE"): Response {
  return snapshotStreamResponse(request, {
    userId,
    load: () => listNotifications(userId, scope),
    legacyNotifications: true,
  });
}
