// GET /api/signup/student/options — the sign-up form's dropdown data (from the E-Learning database) and the student domain.
import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { getCachedStudentSignupOptions } from "@/lib/cache/institutions/server";

export async function GET(request: Request) {
  return runController(async () => NextResponse.json(await getCachedStudentSignupOptions(new URL(request.url).searchParams.get("institutionId") ?? undefined), { headers: { "Cache-Control": "no-store" } }));
}
