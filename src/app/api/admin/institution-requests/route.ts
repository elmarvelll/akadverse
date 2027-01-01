import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSuperAdmin } from "@/lib/admin";
import { listRequests } from "@/services/institutions/onboarding/review.service";

export async function GET(request: Request) {
  return runController(async () => {
    await requireSuperAdmin();
    return NextResponse.json(await listRequests(new URL(request.url).searchParams.get("status")), { headers: { "Cache-Control": "no-store" } });
  });
}
