// POST /api/signup/staff/complete { pendingId, token, password? } — the lecturer confirmed their details: create the account.
import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { completeStaffSignup } from "@/services/auth/staff-signup/complete-staff-signup";

export async function POST(request: Request) {
  return runController(async () => {
    const { email } = await completeStaffSignup(await readJsonBody<Record<string, unknown>>(request));
    return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally
  });
}
