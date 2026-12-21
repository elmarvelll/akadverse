// Shared Google signup identity, checked against the selected institution and role.
import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { readGoogleSignupToken } from "@/services/auth/google-signup/google-signup-token";
import { registrationInstitution } from "@/services/institutions/access";
import { emailMatchesDomain } from "@/services/institutions/policy";
import { badRequest } from "@/lib/service-error";

export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const identity = await readGoogleSignupToken(params.get("token") ?? "");
    const { domain } = await registrationInstitution(params.get("institutionId"), params.get("role"));
    if (!emailMatchesDomain(identity.email, domain)) throw badRequest("Your verified Google email does not match the selected institution and role. Choose a compatible role or use another Google account.");
    return NextResponse.json(identity, { headers: { "Cache-Control": "no-store" } });
  });
}
