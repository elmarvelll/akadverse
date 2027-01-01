import { badRequest, forbidden } from "@/lib/service-error";
import { isValidEmail, isValidLocalPart, normalizeEmail } from "@/lib/account-domains";

export const INSTITUTION_ROLES = ["student", "faculty", "hod", "dapu"] as const;
export type InstitutionRole = typeof INSTITUTION_ROLES[number];
// Who can sign up. HOD and DAPU are given to a lecturer afterwards (services/e-learning/tenancy/responsibilities.ts).
export const SIGNUP_ROLES = ["student", "faculty"] as const;
export type SignupRole = typeof SIGNUP_ROLES[number];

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

/**
 * The school email typed at sign-up: the part before the @ of the school's `domain`, or a whole address, for people whose
 * email is from before their university changed its domain. Being on the uploaded list is what decides, not the domain.
 */
export function typedSchoolEmail(typed: unknown, domain: string): string {
  if (typeof typed !== "string" || !typed.includes("@")) return institutionalEmail(typed, domain);
  if (!isValidEmail(typed)) throw badRequest("Check your school email. It should look like name@" + domain + ".");
  return normalizeEmail(typed);
}

export function effectiveDomain(institution: { defaultDomain: string; roleDomains: { role: string; customDomain: string }[] }, role: InstitutionRole) {
  return institution.roleDomains.find(item => item.role === role)?.customDomain ?? institution.defaultDomain;
}

export function identityKey(name: string, countryCode: string) {
  return `${countryCode.toUpperCase()}:${name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()}`;
}

export function assertAcademicMembership(membership: {
  isActive: boolean; requestedRole: string; emailVerifiedAt: Date | null; staffStatus?: string;
  institution: { isApproved: boolean; isActive: boolean; elearningEnabled: boolean };
} | null, actualRole: string) {
  if (!membership?.isActive || !membership.emailVerifiedAt || membership.requestedRole !== actualRole ||
      !membership.institution.isActive || !membership.institution.isApproved ||
      membership.institution.elearningEnabled !== true) {
    throw forbidden("Your institution's academic workspace is not available. Contact your administrator.");
  }
  // Staff wait for approval (roles plan, phase 5). Students and admins are always APPROVED.
  if (actualRole !== "student" && membership.staffStatus !== undefined && membership.staffStatus !== "APPROVED") {
    throw forbidden(membership.staffStatus === "REJECTED" ? "Your staff account wasn't approved. Contact your university's admin." : "Your account is waiting for approval by your university.");
  }
}

/**
 * Which university stages accept sign-ups for a role. A school being set up
 * (SETUP) accepts nobody; staff can join once the admin opens staff sign-up
 * (STAFF_OPEN); students only once the school is LIVE.
 */
export type SignupAudience = "student" | "staff";
export const SIGNUP_STAGES: Record<SignupAudience, readonly ("SETUP" | "STAFF_OPEN" | "LIVE")[]> = {
  student: ["LIVE"],
  staff: ["STAFF_OPEN", "LIVE"],
};
export function signupAudience(role: InstitutionRole): SignupAudience {
  return role === "student" ? "student" : "staff";
}
export function stageAcceptsRole(stage: string | null | undefined, role: InstitutionRole) {
  return (SIGNUP_STAGES[signupAudience(role)] as readonly string[]).includes(stage ?? "");
}
