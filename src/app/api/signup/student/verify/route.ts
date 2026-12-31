// POST /api/signup/student/verify { pendingId, code } — check the code, then return the student's details from their university's list.
import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { verifyStudentSignup } from "@/services/auth/student-signup/verify-student-signup";

export async function POST(request: Request) {
  return runController(async () => {
    const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request);
    return NextResponse.json(await verifyStudentSignup(pendingId, code), { headers: { "Cache-Control": "no-store" } });
  });
}
