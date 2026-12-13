// src/lib/account-domains.ts
//
// Sign-up account types and the institutional-email rule. Akadverse serves many universities, so no university's domain
// is built in: a person types their WHOLE email and picks an account type separately. (Until 2026-12 the account type
// fixed one university's domain; docs/elearning/systems/authentication-and-domains.md records the change.)
//
// No secrets here — safe to import from the client.
//
// IMPORTANT — the account type is NOT an authorization mechanism: picking "HOD" never grants the HOD role (see
// services/auth/staff-signup/staff-role.ts), and neither does any email domain.

export const ACCOUNT_TYPES = [
  { role: "student", label: "Student" },
  { role: "faculty", label: "Faculty" },
  { role: "hod", label: "HOD" },
  { role: "dapu", label: "DAPU" },
] as const;
// VC and Dean are intentionally NOT selectable: they have no functionality yet
// (docs/elearning/decisions/dean-vc-not-implemented.md), so nobody can sign up or sign in as one.

export type AccountType = (typeof ACCOUNT_TYPES)[number];
export type AccountTypeRole = AccountType["role"];

// Trimmed + lower-cased, matching how every email is stored and compared elsewhere (see src/lib/auth.ts).
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

// Letters, digits and . _ + - before a single "@", then a dotted domain: no spaces, control characters or second "@".
const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= 254 && EMAIL_RE.test(normalized);
}

// Personal mailboxes anyone can open: they say nothing about belonging to a university.
const PERSONAL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "ymail.com", "rocketmail.com", "msn.com", "icloud.com", "me.com", "mac.com", "aol.com",
  "proton.me", "protonmail.com", "pm.me", "mail.com", "zoho.com", "zohomail.com", "tutanota.com", "tuta.com", "fastmail.com",
]);
// Providers with one domain per country (yahoo.co.uk, hotmail.fr…). Only the bare provider domain matches, so a
// university's own "live.unilag.edu.ng" is fine.
const PERSONAL_COUNTRY_DOMAINS = /^(?:yahoo|hotmail|outlook|live|gmx|yandex)\.(?:[a-z]{2,3}|com?\.[a-z]{2})$/;

// True for a valid address that isn't a personal mailbox. It does NOT prove enrolment at any particular university.
export function isInstitutionalEmail(email: string): boolean {
  if (!isValidEmail(email)) return false;
  const domain = normalizeEmail(email).split("@")[1];
  return !PERSONAL_DOMAINS.has(domain) && !PERSONAL_COUNTRY_DOMAINS.test(domain);
}
