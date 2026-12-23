// .../admin/deliveries/ready-items/route.controller.ts
//
// Controller for GET .../ready-items. See
// src/services/marketplace/delivery/list-ready-items.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listReadyItems as listReadyItemsAction } from "@/services/marketplace/delivery/list-ready-items";

export async function listReadyItems(): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const items = await listReadyItemsAction();
    return NextResponse.json({ items });
  });
}
