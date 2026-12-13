// services/auth/signup-email.ts
//
// The one email rule for EVERY sign-up (Student, Faculty, HOD, DAPU; typed or from Google), applied when the code is
// issued and again when the account is created. The browser is never trusted to have checked it.

import { badRequest } from "@/lib/service-error";
import { isAdminEmail } from "@/lib/admin-identity";
import { isInstitutionalEmail, isValidEmail, normalizeEmail } from "@/lib/account-domains";
import { DEV_TEST_DOMAINS } from "@/services/auth/staff-signup/staff-role";

// Returns the normalized address, or throws a 400 the form can show.
export function requireSignupEmail(input: unknown): string {
  const email = normalizeEmail(String(input ?? ""));
  if (!isValidEmail(email)) throw badRequest("Enter your full institutional email address.");
  if (!isInstitutionalEmail(email)) throw badRequest("Use the email address your university gave you, not a personal one.");
  // isAdminEmail matches the platform admin by local part at ANY domain, so signing up with that name somewhere else
  // would make a stranger an administrator. It can only be signed up at the addresses its owner already controls.
  if (isAdminEmail(email) && !Object.values(DEV_TEST_DOMAINS).includes(email.split("@")[1])) {
    throw badRequest("That email address can't be used to sign up.");
  }
  return email;
}
