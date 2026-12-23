// .../admin/vendor-delivery/slots/[slotId]/route.controller.ts
//
// Controller for PATCH .../vendor-delivery/slots/[slotId]. See
// src/services/marketplace/admin/vendor-delivery/manage-vendor-slots.ts.

import { NextRequest, NextResponse } from "next/server";
import { runController, readJsonBody } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { updateVendorSlot, type VendorSlotInput } from "@/services/marketplace/admin/vendor-delivery/manage-vendor-slots";

export async function updateSlot(request: NextRequest, slotId: string): Promise<NextResponse> {
  return runController(async () => {
    const admin = await requireSuperAdmin();
    const body = await readJsonBody<Partial<VendorSlotInput>>(request);
    const slot = await updateVendorSlot(slotId, body, admin.user.id);
    return NextResponse.json({ slot });
  });
}
