// .../admin/delivery-operations/overdue/route.ts
//
// GET -> every Vendor delivery whose student-code deadline passed without a
// valid confirmation and that hasn't been delivered or cancelled since, across
// all days. See src/services/marketplace/vendor-delivery/handover/overdue-confirmations.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listOpenOverdueConfirmations } from "@/services/marketplace/vendor-delivery/handover/overdue-confirmations";

export const dynamic = "force-dynamic";

export async function GET() {
  return runController(async () => {
    await requireSuperAdmin();
    return NextResponse.json({ overdue: await listOpenOverdueConfirmations() });
  });
}
