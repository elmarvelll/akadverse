// src/app/api/marketplace/admin/products/route.controller.ts
//
// Controller for GET /api/marketplace/admin/products. See
// src/services/marketplace/admin/list-products-for-admin.ts.

import { NextRequest, NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { listProductsForAdmin } from "@/services/marketplace/admin/list-products-for-admin";

export async function listProducts(request: NextRequest): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const result = await listProductsForAdmin(request.nextUrl.searchParams);
    return NextResponse.json(result);
  });
}
