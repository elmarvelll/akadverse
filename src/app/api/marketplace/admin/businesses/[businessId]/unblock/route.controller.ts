// .../admin/businesses/[businessId]/unblock/route.controller.ts
//
// Controller for POST .../unblock. See
// src/services/marketplace/admin/unblock-business.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { unblockBusiness } from "@/services/marketplace/admin/unblock-business";

export async function unblock(businessId: string): Promise<NextResponse> {
  return runController(async () => {
    const admin = await requireSuperAdmin();
    await unblockBusiness(businessId, admin.user.id);
    return NextResponse.json({ message: "Business unblocked." });
  });
}
