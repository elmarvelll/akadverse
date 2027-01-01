import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { readMicrosoftSignupToken } from "@/services/auth/microsoft-signup/microsoft-signup-token";
import { registrationInstitution } from "@/services/institutions/access";

export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const identity = await readMicrosoftSignupToken(params.get("token") ?? "");
    // Whether the email is on the school's list is checked when they continue (start-student- and start-staff-signup.ts).
    await registrationInstitution(params.get("institutionId"), params.get("role"));
    return NextResponse.json({ email: identity.email, firstName: identity.firstName, lastName: identity.lastName }, { headers: { "Cache-Control": "no-store" } });
  });
}
