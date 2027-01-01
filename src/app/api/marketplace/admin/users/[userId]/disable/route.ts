// .../admin/users/[userId]/disable/route.ts
//
// POST -> disables a super admin account. Thin route — see ./route.controller.ts.

import { NextRequest } from "next/server";
import { disableUser } from "@/app/api/marketplace/admin/users/[userId]/disable/route.controller";

export async function POST(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return disableUser(request, userId);
}
