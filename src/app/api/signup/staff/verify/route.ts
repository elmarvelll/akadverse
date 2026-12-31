// POST /api/signup/staff/verify { pendingId, code } — check the code, then return the lecturer's details from their university's list.
import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { verifyStaffSignup } from "@/services/auth/staff-signup/verify-staff-signup";

export async function POST(request: Request) {
  return runController(async () => {
    const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request);
    return NextResponse.json(await verifyStaffSignup(pendingId, code), { headers: { "Cache-Control": "no-store" } });
  });
}
