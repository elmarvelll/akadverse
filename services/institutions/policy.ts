import { badRequest, forbidden } from "@/lib/service-error";
import { isValidLocalPart } from "@/lib/account-domains";

export const INSTITUTION_ROLES = ["student", "faculty", "hod", "dapu", "dean", "vc"] as const;
export type InstitutionRole = typeof INSTITUTION_ROLES[number];
export const LEGACY_WORKSPACE_KEY = "existing-academic-workspace";

export function institutionRole(value: unknown): InstitutionRole {
  if (typeof value !== "string" || !INSTITUTION_ROLES.includes(value as InstitutionRole)) throw badRequest("Invalid institutional role.");
  return value as InstitutionRole;
}

export function normalizeDomain(value: unknown): string {
  if (typeof value !== "string") throw badRequest("Enter a valid domain.");
  const domain = value.trim().toLowerCase();
  const labels = domain.split(".");
  if (domain.length > 253 || labels.length < 2 || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) || !/^[a-z]{2,63}$/.test(labels.at(-1)!)) {
    throw badRequest("Enter a hostname without @, a protocol, path or wildcard.");
  }
  return domain;
}

export function emailMatchesDomain(email: string, domain: string): boolean {
  const parts = email.trim().toLowerCase().split("@");
  return parts.length === 2 && parts[0] === parts[0].trim() && isValidLocalPart(parts[0]) && parts[1] === domain;
}

export function institutionalEmail(localPart: unknown, domain: string): string {
  if (typeof localPart !== "string" || !isValidLocalPart(localPart)) throw badRequest("Enter the part of your email before @.");
  return `${localPart.trim().toLowerCase()}@${normalizeDomain(domain)}`;
}

export function effectiveDomain(institution: { defaultDomain: string; roleDomains: { role: string; customDomain: string }[] }, role: InstitutionRole) {
  return institution.roleDomains.find(item => item.role === role)?.customDomain ?? institution.defaultDomain;
}

export function identityKey(name: string, countryCode: string) {
  return `${countryCode.toUpperCase()}:${name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()}`;
}

export function assertLegacyAcademicMembership(membership: {
  isActive: boolean; requestedRole: string; emailVerifiedAt: Date | null;
  institution: { isApproved: boolean; isActive: boolean; legacyWorkspaceKey: string | null };
} | null, actualRole: string) {
  if (!membership?.isActive || !membership.emailVerifiedAt || membership.requestedRole !== actualRole ||
      !membership.institution.isActive || !membership.institution.isApproved ||
      membership.institution.legacyWorkspaceKey !== LEGACY_WORKSPACE_KEY) {
    throw forbidden("Your institution's academic workspace is not available. Contact your administrator.");
  }
}
