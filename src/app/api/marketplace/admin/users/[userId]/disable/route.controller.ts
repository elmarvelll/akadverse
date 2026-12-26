// Controller for POST .../users/[userId]/disable. See src/services/admin/super-admins.ts.
//
// The target comes from the URL and the acting admin only from requireSuperAdmin()'s
// server-side check, so nothing the browser sends can change who acts or on whom.

import { NextResponse, type NextRequest } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { assertSameOrigin } from "@/services/institutions/admin";
import { disableSuperAdmin } from "@/services/admin/super-admins";

export async function disableUser(request: NextRequest, userId: string): Promise<NextResponse> {
  return runController(async () => {
    const admin = await requireSuperAdmin();
    assertSameOrigin(request);
    await disableSuperAdmin(userId, admin.user.id);
    return NextResponse.json({ message: "Account disabled. It can no longer sign in." });
  });
}
