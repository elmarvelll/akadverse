// src/app/api/marketplace/admin/dropoffs/route.controller.ts
//
// Controller for GET .../admin/dropoffs. See
// src/services/marketplace/delivery/list-pending-dropoffs.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireAdmin } from "@/lib/marketplace-admin";
import { listPendingDropoffs as listPendingDropoffsAction } from "@/services/marketplace/delivery/list-pending-dropoffs";

export async function listPendingDropoffs(): Promise<NextResponse> {
  return runController(async () => {
    await requireAdmin();
    const dropoffs = await listPendingDropoffsAction();
    return NextResponse.json({ dropoffs });
  });
}
