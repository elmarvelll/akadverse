// POST /api/password-reset/resend { resetId } — a fresh code (the old one stops working; cooldown applies).
import { after, NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { resendPasswordReset } from "@/services/auth/password-reset/issue-reset-otp";
import { sendResetOtpEmail } from "@/services/auth/password-reset/send-reset-email";

export async function POST(request: Request) {
  return runController(async () => {
    const { resetId } = await readJsonBody<{ resetId: string }>(request);
    // After the response, for the same reason as start.
    return NextResponse.json(await resendPasswordReset(resetId, async (to, code) => after(() => sendResetOtpEmail(to, code))));
  });
}
