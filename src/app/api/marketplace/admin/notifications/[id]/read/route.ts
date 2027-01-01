// src/app/api/marketplace/admin/notifications/[id]/read/route.ts
//
// POST -> marks one of the signed-in super admin's own ADMIN notifications as read.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { markNotificationRead } from "@/services/marketplace/notifications/notification.service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return runController(async () => {
    const session = await requireSuperAdmin();
    await markNotificationRead(session.user.id, id, "ADMIN");
    return NextResponse.json({ message: "Marked as read." });
  });
}
