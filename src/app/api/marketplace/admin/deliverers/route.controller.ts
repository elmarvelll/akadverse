// src/app/api/marketplace/admin/deliverers/route.controller.ts
//
// Controller for GET /api/marketplace/admin/deliverers. See
// src/services/marketplace/deliverer/list-deliverer-applications.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listDelivererApplications } from "@/services/marketplace/deliverer/list-deliverer-applications";

export async function listDeliverers(): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const deliverers = await listDelivererApplications();
    return NextResponse.json({ deliverers });
  });
}
