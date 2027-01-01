import { badRequest } from "@/lib/service-error";
import { readGoogleSignupToken } from "@/services/auth/google-signup/google-signup-token";
import { readMicrosoftSignupToken } from "@/services/auth/microsoft-signup/microsoft-signup-token";

export interface SignupIdentityInput { googleToken?: string; microsoftToken?: string }

/** Provider identity comes only from its purpose-bound token, never a browser email. */
export async function readSignupIdentity(input: SignupIdentityInput) {
  if (input.googleToken !== undefined && input.microsoftToken !== undefined) throw badRequest("Use one sign-in provider at a time.");
  if (input.googleToken !== undefined) {
    if (typeof input.googleToken !== "string" || !input.googleToken) throw badRequest("Continue with Google again.");
    return { ...await readGoogleSignupToken(input.googleToken), authMethod: "google" as const };
  }
  if (input.microsoftToken !== undefined) {
    if (typeof input.microsoftToken !== "string" || !input.microsoftToken) throw badRequest("Continue with Microsoft again.");
    return { ...await readMicrosoftSignupToken(input.microsoftToken), authMethod: "microsoft" as const };
  }
  return null;
}
