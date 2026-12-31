// POST /api/signup/student/complete { pendingId, token, password? } — the student confirmed their details: create the account.
import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { completeStudentSignup } from "@/services/auth/student-signup/complete-student-signup";

export async function POST(request: Request) {
  return runController(async () => {
    const { email } = await completeStudentSignup(await readJsonBody<Record<string, unknown>>(request));
    return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally
  });
}
