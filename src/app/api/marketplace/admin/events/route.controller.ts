// src/app/api/marketplace/admin/events/route.controller.ts
//
// Controller for GET /api/marketplace/admin/events. See
// src/services/marketplace/admin/list-order-events.ts.

import { NextRequest, NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listOrderEvents } from "@/services/marketplace/admin/list-order-events";

export async function listEvents(request: NextRequest): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const result = await listOrderEvents(request.nextUrl.searchParams);
    return NextResponse.json(result);
  });
}
