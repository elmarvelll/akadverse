import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { badRequest } from "@/lib/service-error";
import { readMicrosoftSignupToken } from "@/services/auth/microsoft-signup/microsoft-signup-token";
import { registrationInstitution } from "@/services/institutions/access";
import { emailMatchesDomain } from "@/services/institutions/policy";

export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const identity = await readMicrosoftSignupToken(params.get("token") ?? "");
    const { domain } = await registrationInstitution(params.get("institutionId"), params.get("role"));
    if (!emailMatchesDomain(identity.email, domain)) throw badRequest("Your verified Microsoft email does not match the selected institution and role. Choose a compatible role or use another Microsoft account.");
    return NextResponse.json({ email: identity.email, firstName: identity.firstName, lastName: identity.lastName }, { headers: { "Cache-Control": "no-store" } });
  });
}
