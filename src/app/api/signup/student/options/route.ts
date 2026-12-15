// GET /api/signup/student/options — the sign-up form's dropdown data (from the E-Learning database) and the student domain.
import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { getStudentSignupOptions } from "@/services/auth/student-signup/get-signup-options";

export async function GET(request: Request) {
  return runController(async () => NextResponse.json(await getStudentSignupOptions(new URL(request.url).searchParams.get("institutionId") ?? undefined), { headers: { "Cache-Control": "no-store" } }));
}
