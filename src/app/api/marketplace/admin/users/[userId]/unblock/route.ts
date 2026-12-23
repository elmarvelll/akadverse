// POST .../admin/users/[userId]/unblock -> admin lifts a user block.
// See src/services/marketplace/admin/block-user.ts.

import { NextRequest, NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { unblockUser } from "@/services/marketplace/admin/block-user";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return runController(async () => {
    const admin = await requireSuperAdmin();
    await unblockUser(userId, admin.user.id);
    return NextResponse.json({ message: "User unblocked." });
  });
}
