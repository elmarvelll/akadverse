// src/app/api/marketplace/admin/notifications/stream/route.ts
//
// GET -> the signed-in super admin's ADMIN notifications as Server-Sent Events,
// for the admin notification bell (src/features/admin/components/AdminNotificationBell.tsx).
// The student stream (/api/marketplace/notifications/stream) is students only.

import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { serviceErrorResponse } from "@/lib/controller-helpers";
import { notificationStreamResponse } from "@/services/marketplace/notifications/notification-stream";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  let session;
  try { session = await requireSuperAdmin(); }
  catch (error) { return serviceErrorResponse(error); }
  return notificationStreamResponse(request, session.user.id, "ADMIN");
}
