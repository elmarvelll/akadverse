// Checks on typed email addresses, shared by sign-up, password reset and super admin accounts. Which domain a school's
// students and lecturers use is decided in src/services/institutions/access.ts.

// Letters, digits and . _ + - only (what an institutional mailbox local part can sensibly hold); no "@", spaces or
// control characters, so it can't smuggle in a different domain.
const LOCAL_PART_RE = /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/i;

export function isValidLocalPart(localPart: string): boolean {
  return LOCAL_PART_RE.test(localPart.trim());
}

// ---------------------------------------------------------------------------
// Whole-address checks, used by password reset (services/auth/password-reset).
// ---------------------------------------------------------------------------

// Trimmed + lower-cased, matching how every email is stored and compared elsewhere (see src/auth.ts).
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

// Letters, digits and . _ + - before a single "@", then a dotted domain: no spaces, control characters or second "@".
const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= 254 && EMAIL_RE.test(normalized);
}
