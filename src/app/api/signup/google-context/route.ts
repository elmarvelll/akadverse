// The verified Google email to show on the sign-up form, once the school accepts sign-ups for the role.
import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { readGoogleSignupToken } from "@/services/auth/google-signup/google-signup-token";
import { registrationInstitution } from "@/services/institutions/access";

export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const identity = await readGoogleSignupToken(params.get("token") ?? "");
    // Whether the email is on the school's list is checked when they continue (start-student- and start-staff-signup.ts).
    await registrationInstitution(params.get("institutionId"), params.get("role"));
    return NextResponse.json(identity, { headers: { "Cache-Control": "no-store" } });
  });
}
