// src/app/api/cron/vendor-slot-briefing/route.ts
//
// Pre-slot Vendor delivery operation: auto-assign planned deliverers and brief
// admins and deliverers two hours before each slot. Call it every 5-10
// minutes with `Authorization: Bearer $CRON_SECRET` (an external scheduler
// such as cron-job.org — see README "Scheduled jobs"). Safe to call more
// often or from two schedulers: every notice is sent at most once. Only this
// app runs it (AkadVerse has no equivalent), so it ignores
// MARKETPLACE_SCHEDULED_JOBS. See src/services/marketplace/vendor-delivery/slot-briefing.ts.

import { NextRequest, NextResponse } from "next/server";
import { requireCronSecret } from "@/lib/cron-auth";
import { runSlotBriefings } from "@/services/marketplace/vendor-delivery/slot-briefing";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = requireCronSecret(request);
  if (authError) return authError;
  if (process.env.MARKETPLACE_VENDOR_BRIEFING_ENABLED !== "true") return NextResponse.json({ error: "Vendor briefings are owned by the standalone Marketplace. Enable here only after transferring scheduler ownership." }, { status: 503 });
  return NextResponse.json(await runSlotBriefings());
}
