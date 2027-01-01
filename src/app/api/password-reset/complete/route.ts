// POST /api/password-reset/complete { resetId, code, password } — check the code and set the new password.
import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { completePasswordReset, type CompletePasswordResetInput } from "@/services/auth/password-reset/complete-password-reset";

export async function POST(request: Request) {
  return runController(async () => {
    await completePasswordReset(await readJsonBody<CompletePasswordResetInput>(request));
    return NextResponse.json({ ok: true }); // the browser then signs in normally
  });
}
