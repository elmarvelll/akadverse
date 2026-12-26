// src/services/institutions/onboarding/config.ts
//
// Limits for university onboarding (todo/roles-and-onboarding.md, HOW A UNIVERSITY JOINS). One place so the APIs,
// the form and the tests agree.

export const REQUEST_CODE_TTL_MS = 10 * 60 * 1000;
export const REQUEST_CODE_MAX_ATTEMPTS = 5;
export const REQUEST_CODE_COOLDOWN_MS = 60 * 1000;
// Codes per request in a day, across resends.
export const REQUEST_CODES_PER_DAY = 10;
// Site-wide cap on new requests, since the form is public and sends email.
export const MAX_NEW_REQUESTS_PER_HOUR = 50;
// How long a confirmed requester may keep editing before confirming their email again.
export const REQUEST_SESSION_MS = 2 * 60 * 60 * 1000;
// A request that was started but never sent is deleted after this long untouched (cleanup.service.ts).
export const DRAFT_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
export const REQUEST_COOKIE = "akv_onboarding";

export const DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;
export const DOCUMENT_TYPES = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" } as const;
export type DocumentType = keyof typeof DOCUMENT_TYPES;
export const DOCUMENT_KINDS = ["logo", "letter", "staffId", "nucLicence"] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export const onboardingBucket = () => process.env.SUPABASE_ONBOARDING_BUCKET || "institution-requests";

// One-time links (set password, admin invites).
export const ACCOUNT_LINK_TTL_MS = 48 * 60 * 60 * 1000;

// Signed document links for super admins.
export const DOCUMENT_LINK_SECONDS = 60;

// Common free email providers: never a school's domain (checklist, phase 4).
export const PUBLIC_EMAIL_PROVIDERS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "ymail.com", "outlook.com", "hotmail.com", "live.com", "msn.com",
  "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "zoho.com", "gmx.com", "mail.com", "yandex.com",
]);
