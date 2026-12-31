// Email domains for students and lecturers (roles plan, phase 4 checklist). HOD and DAPU have none: nobody signs up as
// either, they are lecturers. The institution admin chooses them. A domain that was never set is saved straight away; changing a
// saved one becomes a request that a super admin decides (domain-changes.service.ts), and the saved one stays in use
// until then. Any domain is allowed, on the school's AkadVerse record or not, except a public provider such as
// gmail.com, a shared ending such as edu.ng, or one that overlaps another school's.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { normalizeDomain } from "@/services/institutions/policy";
import { PUBLIC_EMAIL_PROVIDERS } from "@/services/institutions/onboarding/config";
import { notifyAdmins } from "@/services/marketplace/notifications/notification.service";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { domainWithin } from "./shared";

export const DOMAIN_ROLES = ["student", "faculty"] as const;
export type DomainRole = (typeof DOMAIN_ROLES)[number];
// "dapu" is only for changes asked for before DAPU became a lecturer's responsibility.
export const DOMAIN_ROLE_LABEL: Record<DomainRole | "dapu", string> = { student: "Students", faculty: "Lecturers", dapu: "DAPU" };
// Endings many organisations share, such as edu.ng or ac.uk. No school owns one.
const SHARED_ENDING = /^(ac|co|com|edu|gov|mil|net|org|sch)\.[a-z]{2}$/;

export async function readDomains(institutionId: string, db: Pick<typeof prisma, "institutionRoleDomain"> = prisma) {
  const rows = await db.institutionRoleDomain.findMany({ where: { institutionId, role: { in: [...DOMAIN_ROLES] } }, select: { role: true, customDomain: true } });
  return Object.fromEntries(DOMAIN_ROLES.map((role) => [role, rows.find((row) => row.role === role)?.customDomain ?? null])) as Record<DomainRole, string | null>;
}

/** The domain in its saved form, or an error that says why this school can't use it. */
export async function checkDomain(school: { id: string; defaultDomain: string; discoveredDomains: string[] }, role: DomainRole, value: unknown) {
  const label = DOMAIN_ROLE_LABEL[role];
  let domain: string;
  try { domain = normalizeDomain(value); } catch { throw badRequest(`${label}: enter the part after @ in their school email, for example ${role === "student" ? "students.university.edu" : "university.edu"}.`); }
  if (PUBLIC_EMAIL_PROVIDERS.has(domain)) throw badRequest(`${label}: ${domain} is a public email provider. Use your university's own domain.`);
  if (SHARED_ENDING.test(domain)) throw badRequest(`${label}: ${domain} is shared by many organisations. Enter your university's full domain, for example university.${domain}.`);
  // Under this school's own record only an exact match clashes. Anywhere else, a domain above or below another
  // school's does too, so nobody can take a part of another school's domain.
  const own = [school.defaultDomain, ...school.discoveredDomains].filter(Boolean).some((root) => domainWithin(domain, root));
  const others = await prisma.institution.findMany({ where: { id: { not: school.id } }, select: { defaultDomain: true, discoveredDomains: true, roleDomains: { select: { customDomain: true } } } });
  const taken = others.flatMap((other) => [other.defaultDomain, ...other.discoveredDomains, ...other.roleDomains.map((row) => row.customDomain)]).filter(Boolean);
  if (taken.some((other) => other === domain || (!own && (domainWithin(domain, other) || domainWithin(other, domain))))) {
    throw conflict(`${label}: ${domain} belongs to another university on AkadVerse. Contact AkadVerse if it's yours.`);
  }
  return domain;
}

/**
 * Saves the domains that were never set, and asks for approval to change the ones that were. A role left out, or left
 * empty when it has no domain yet, is skipped. Returns the domains now in use and which roles were saved or requested.
 */
export async function saveDomains(admin: SchoolAdmin, input: Record<string, unknown>) {
  const current = await readDomains(admin.institutionId);
  const isBlank = (value: unknown) => value === undefined || value === null || (typeof value === "string" && !value.trim());
  const wanted: Partial<Record<DomainRole, string>> = {};
  for (const role of DOMAIN_ROLES) {
    if (input[role] === undefined || (isBlank(input[role]) && !current[role])) continue;
    if (typeof input[role] === "string" && input[role].trim().toLowerCase() === current[role]) continue;
    wanted[role] = await checkDomain(admin.institution, role, input[role]);
  }
  if (DOMAIN_ROLES.every((role) => !current[role] && !wanted[role])) throw badRequest("Enter at least one email domain, for example university.edu.");

  const { saved, requested } = await prisma.$transaction(async (tx) => {
    // Lock the school's row so two admins saving at once apply one after the other.
    await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${admin.institutionId} FOR UPDATE`;
    const before = await readDomains(admin.institutionId, tx);
    const saved: DomainRole[] = [], requested: DomainRole[] = [];
    for (const role of DOMAIN_ROLES) {
      const domain = wanted[role], from = before[role];
      if (!domain || domain === from) continue;
      if (!from) {
        await tx.institutionRoleDomain.create({ data: { institutionId: admin.institutionId, role, customDomain: domain } });
        saved.push(role);
        continue;
      }
      if (await tx.institutionDomainChange.findFirst({ where: { institutionId: admin.institutionId, role, status: "PENDING" }, select: { id: true } })) {
        throw conflict(`${DOMAIN_ROLE_LABEL[role]}: a change is already waiting for approval. Cancel it first to ask for a different domain.`);
      }
      const change = await tx.institutionDomainChange.create({ data: { institutionId: admin.institutionId, role, fromDomain: from, toDomain: domain, requestedById: admin.userId } });
      await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "DOMAIN_CHANGE_REQUESTED", targetType: "InstitutionDomainChange", targetId: change.id,
        before: { role, domain: from }, after: { role, domain } });
      requested.push(role);
    }
    if (saved.length) {
      await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_DOMAINS_SAVED", targetType: "Institution", targetId: admin.institutionId,
        before, after: Object.fromEntries(saved.map((role) => [role, wanted[role]])) });
    }
    return { saved, requested };
  });
  if (saved.length) invalidateInstitutionSignupCache(admin.institutionId);
  if (requested.length) {
    await notifyAdmins({ type: "institution-domain-change", title: "Email domain change to approve", message: `${admin.institution.name} asked to change the email domain for ${requested.map((role) => DOMAIN_ROLE_LABEL[role]).join(", ")}.`, targetUrl: "/super-admin/e-learning/domain-changes" }).catch(() => {});
  }
  return { domains: await readDomains(admin.institutionId), saved, requested };
}
