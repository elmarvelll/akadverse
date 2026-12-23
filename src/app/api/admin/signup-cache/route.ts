import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSuperAdmin } from "@/lib/admin";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

/** Manual recovery for missed webhooks; same current-DB admin/origin checks as institution mutations. */
export async function POST(request: Request) {
  return runController(async () => {
    await requireSuperAdmin(); assertSameOrigin(request);
    invalidateInstitutionSignupCache();
    return NextResponse.json({ invalidated: true });
  });
}
