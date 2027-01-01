# Role-aware Google signup

New verified Google identities can select Student or Lecturer and an approved active institution. The Google identity token contains the verified email and names, not an authoritative role or institution. Existing Google sign-in continues to accept existing accounts of any supported role after Google verifies the email.

The shared `/api/signup/google-context` endpoint validates the identity token and compares its email with the selected institution's current domain for the selected role. Exact role overrides take precedence over the default domain. Both student and staff signup start APIs independently validate the same domain rule, using the token email rather than a browser-supplied email/local part. OTP verification rechecks the current institution and domain configuration from the database.

Google staff signup uses the existing staff OTP flow and records `authMethod: google` with no password hash. The verified email must be on the university's staff list, which is what approves the account; Google authentication alone grants nothing. See [lecturer profiles](staff-signup-profiles.md).

The signup role picker remains available with a Google token. The form fetches the role-validated identity, shows the verified email read-only, and doesn't ask for a password. Invalid or incompatible identities show the server's error, while the user can change their selected role or institution. Following successful OTP verification, staff Google users resume Google sign-in.

Google signup token utilities now live under `src/services/auth/google-signup/`. The old student import is a compatibility re-export. The reader also accepts previously issued student-purpose identity tokens for their remaining validity period; identity/domain checks apply equally. The old student-only identity endpoint remains available for compatibility, but current forms use the guarded shared endpoint.

Automated coverage includes both role choices, domain mismatches between them, default-domain fallback, invalid/expired/wrong-purpose tokens, current institution status, configuration changes before OTP verification, Google staff accounts without passwords, and existing Google logins. Test accounts, institution ownership, provider secrets, and production data were not modified.
