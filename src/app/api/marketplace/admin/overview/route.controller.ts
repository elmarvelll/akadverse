// src/app/api/marketplace/admin/overview/route.controller.ts
//
// Controller for GET /api/marketplace/admin/overview. See
// src/services/marketplace/admin/get-overview-stats.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { getOverviewStats } from "@/services/marketplace/admin/get-overview-stats";

export async function getOverview(): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    return NextResponse.json(await getOverviewStats());
  });
}
