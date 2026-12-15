// POST /api/password-reset/start { email } — email a reset code. Answers the same whether or not the email has an account.
import { after, NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { startPasswordReset } from "@/services/auth/password-reset/issue-reset-otp";
import { sendResetOtpEmail } from "@/services/auth/password-reset/send-reset-email";

export async function POST(request: Request) {
  return runController(async () => {
    const { email } = await readJsonBody<{ email: string }>(request);
    // Sent after the response: waiting for the email provider would make real accounts answer noticeably slower.
    const result = await startPasswordReset(email, async (to, code) => after(() => sendResetOtpEmail(to, code)));
    return NextResponse.json(result, { status: 201 });
  });
}
