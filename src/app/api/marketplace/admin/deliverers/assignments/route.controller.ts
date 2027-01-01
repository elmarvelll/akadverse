// src/app/api/marketplace/admin/deliverers/assignments/route.controller.ts
//
// Controller for GET .../admin/deliverers/assignments. See
// src/services/marketplace/delivery/list-deliverer-assignments.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listDelivererAssignments as listDelivererAssignmentsAction } from "@/services/marketplace/delivery/list-deliverer-assignments";

export async function listDelivererAssignments(): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const deliverers = await listDelivererAssignmentsAction();
    return NextResponse.json({ deliverers });
  });
}
