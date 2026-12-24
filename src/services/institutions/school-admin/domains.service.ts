// Email domains for students, lecturers and DAPU (roles plan, phase 4 checklist). There is no HOD domain: nobody
// signs up as HOD. Each domain must belong to the school (one of its known domains or a subdomain of one), must not
// be a public provider such as gmail.com, and must not belong to another school. Once the school is LIVE, only
// AkadVerse changes domains, because people are already signing up with them.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { normalizeDomain } from "@/services/institutions/policy";
import { PUBLIC_EMAIL_PROVIDERS } from "@/services/institutions/onboarding/config";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { domainWithin } from "./shared";

export const DOMAIN_ROLES = ["student", "faculty", "dapu"] as const;
export type DomainRole = (typeof DOMAIN_ROLES)[number];
const label: Record<DomainRole, string> = { student: "Students", faculty: "Lecturers", dapu: "DAPU" };

export async function readDomains(institutionId: string) {
  const rows = await prisma.institutionRoleDomain.findMany({ where: { institutionId, role: { in: [...DOMAIN_ROLES] } }, select: { role: true, customDomain: true } });
  return Object.fromEntries(DOMAIN_ROLES.map((role) => [role, rows.find((row) => row.role === role)?.customDomain ?? null])) as Record<DomainRole, string | null>;
}

export async function saveDomains(admin: SchoolAdmin, input: Record<string, unknown>) {
  if (admin.institution.stage === "LIVE") throw conflict("Your university is live, so email domains can only be changed by AkadVerse. Contact us with the new domain.");
  const known = [admin.institution.defaultDomain, ...admin.institution.discoveredDomains].filter(Boolean);
  const chosen = {} as Record<DomainRole, string>;
  for (const role of DOMAIN_ROLES) {
    let domain: string;
    try { domain = normalizeDomain(input[role]); } catch { throw badRequest(`${label[role]}: enter the part after @ in their school email, for example ${role === "student" ? "stu.cu.edu.ng" : "cu.edu.ng"}.`); }
    if (PUBLIC_EMAIL_PROVIDERS.has(domain)) throw badRequest(`${label[role]}: ${domain} is a public email provider. Use your university's own domain.`);
    if (!known.some((root) => domainWithin(domain, root))) {
      throw badRequest(`${label[role]}: ${domain} isn't one of your university's domains (${known.join(", ")}) or a subdomain of one. Contact AkadVerse to add it.`);
    }
    chosen[role] = domain;
  }
  const used = await prisma.institution.findFirst({
    where: { id: { not: admin.institutionId }, OR: Object.values(chosen).flatMap((domain) => [{ defaultDomain: domain }, { discoveredDomains: { has: domain } }, { roleDomains: { some: { customDomain: domain } } }]) },
    select: { id: true },
  });
  if (used) throw conflict("One of these domains belongs to another university on AkadVerse. Contact AkadVerse if it's yours.");

  await prisma.$transaction(async (tx) => {
    // Lock the school's row so two admins saving at once apply one after the other.
    await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${admin.institutionId} FOR UPDATE`;
    const before = await tx.institutionRoleDomain.findMany({ where: { institutionId: admin.institutionId, role: { in: [...DOMAIN_ROLES] } }, select: { role: true, customDomain: true } });
    for (const role of DOMAIN_ROLES) {
      await tx.institutionRoleDomain.upsert({
        where: { institutionId_role: { institutionId: admin.institutionId, role } },
        create: { institutionId: admin.institutionId, role, customDomain: chosen[role] },
        update: { customDomain: chosen[role] },
      });
    }
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_DOMAINS_SAVED", targetType: "Institution", targetId: admin.institutionId,
      before: Object.fromEntries(before.map((row) => [row.role, row.customDomain])), after: chosen });
  });
  invalidateInstitutionSignupCache(admin.institutionId);
  return readDomains(admin.institutionId);
}
