// src/app/api/marketplace/notifications/stream/route.ts
//
// GET -> the signed-in student's notification stream (Server-Sent Events). The
// Marketplace NotificationProvider opens exactly one EventSource to it per
// session. How delivery works: src/services/marketplace/notifications/notification-stream.ts.
// Super admins use /api/marketplace/admin/notifications/stream instead.
//
// Node runtime (not edge): needs Prisma and the session helper.

import { NextRequest } from "next/server";
import { getActiveSession } from "@/lib/marketplace-session";
import { serviceErrorResponse } from "@/lib/controller-helpers";
import { notificationStreamResponse } from "@/services/marketplace/notifications/notification-stream";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  let session;
  try { session = await getActiveSession(); }
  catch (error) { return serviceErrorResponse(error); }
  if (!session?.user?.id) {
    return new Response("Not signed in.", { status: 401 });
  }
  return notificationStreamResponse(request, session.user.id, "MARKETPLACE");
}
