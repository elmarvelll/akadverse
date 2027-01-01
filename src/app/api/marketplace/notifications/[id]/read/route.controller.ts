// src/app/api/marketplace/notifications/[id]/read/route.controller.ts
//
// Controller for POST .../notifications/[id]/read. See
// src/services/marketplace/notifications/notification.service.ts.

import { NextResponse } from "next/server";
import { runController, requireSession } from "@/lib/marketplace-controller-helpers";
import { markNotificationRead } from "@/services/marketplace/notifications/notification.service";

export async function markNotificationAsRead(notificationId: string): Promise<NextResponse> {
  return runController(async () => {
    const session = await requireSession();
    await markNotificationRead(session.user.id, notificationId, "MARKETPLACE");
    return NextResponse.json({ message: "Marked as read." });
  });
}
