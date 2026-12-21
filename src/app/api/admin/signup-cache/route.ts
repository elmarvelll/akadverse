import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { assertSameOrigin, requireInstitutionAdmin } from "@/services/institutions/admin";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

/** Manual recovery for missed webhooks; same current-DB admin/origin checks as institution mutations. */
export async function POST(request: Request) {
  return runController(async () => {
    await requireInstitutionAdmin(); assertSameOrigin(request);
    invalidateInstitutionSignupCache();
    return NextResponse.json({ invalidated: true });
  });
}
