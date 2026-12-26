// .../admin/vendor-delivery/roster/[assignmentId]/route.controller.ts
//
// Controller for DELETE .../roster/[assignmentId] — cancels a roster
// assignment. See src/services/marketplace/admin/roster/manage-roster.ts.

import { NextResponse } from "next/server";
import { runController } from "@/lib/marketplace-controller-helpers";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { cancelRosterAssignment } from "@/services/marketplace/admin/roster/manage-roster";

export async function deleteAssignment(assignmentId: string): Promise<NextResponse> {
  return runController(async () => {
    const admin = await requireSuperAdmin();
    await cancelRosterAssignment(assignmentId, admin.user.id);
    return NextResponse.json({ message: "Roster assignment cancelled." });
  });
}
