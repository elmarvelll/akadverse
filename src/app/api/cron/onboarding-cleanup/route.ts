import { NextRequest, NextResponse } from "next/server";
import { requireCronSecret } from "@/lib/cron-auth";
import { deleteAbandonedDrafts } from "@/services/institutions/onboarding/cleanup.service";

// Daily (vercel.json): deletes university requests that were started but never sent.
export async function GET(request: NextRequest) {
  const denied = requireCronSecret(request);
  if (denied) return denied;
  return NextResponse.json(await deleteAbandonedDrafts(), { headers: { "Cache-Control": "no-store" } });
}
