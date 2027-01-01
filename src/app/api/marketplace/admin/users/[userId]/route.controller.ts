// .../admin/users/[userId]/route.controller.ts
//
// Controller for GET .../users/[userId]. See
// src/services/marketplace/admin/get-user-detail.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { getUserDetail } from "@/services/marketplace/admin/get-user-detail";

export async function getUser(userId: string): Promise<NextResponse> {
  return runController(async () => {
    await requireSuperAdmin();
    const user = await getUserDetail(userId);
    return NextResponse.json({ user });
  });
}
