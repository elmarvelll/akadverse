// Legacy email-name matcher retained for compatibility.
// Never use this helper for authorization: User.isAdmin is the database authority.

export const ADMIN_EMAIL_LOCAL_PART = "marvelousifezue31";

export function isAdminEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  const at = normalized.lastIndexOf("@");
  if (at <= 0 || at === normalized.length - 1) return false; // needs both a local part and a domain
  return normalized.slice(0, at) === ADMIN_EMAIL_LOCAL_PART;
}
