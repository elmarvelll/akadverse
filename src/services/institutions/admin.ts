import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { directoryDataset, safeWebsite } from "@/services/institutions/directory";
import { institutionRole, normalizeDomain } from "@/services/institutions/policy";
import { recordAudit } from "@/services/audit/record-audit";

// Approved institutions per page in the admin grid (matches the directory's DIRECTORY_PAGE_SIZE).
export const INSTITUTIONS_PAGE_SIZE = 12;

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  // Admin mutations are browser-only; require an Origin, including on DELETE.
  if (!origin || origin !== new URL(request.url).origin) throw forbidden("Invalid request origin.");
}

export async function approveInstitution(adminId: string, body: Record<string, unknown>) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Invalid request body.");
  if (typeof body.directoryKey !== "string" || body.directoryKey.length > 210) throw badRequest("Select a directory institution.");
  // Re-read trusted server directory data. Browser cannot invent a university/domain.
  const entry = (await directoryDataset()).find(row => row.key === body.directoryKey);
  if (!entry) throw badRequest("Institution not found in the directory.");
  const defaultDomain = normalizeDomain(body.defaultDomain);
  if (!entry.domains.includes(defaultDomain)) throw badRequest("Choose one of the discovered domains.");
  const slug = entry.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 140) + "-" + entry.countryCode.toLowerCase();
  try {
    const institution = await prisma.$transaction(async tx => {
      if (await tx.institution.findUnique({ where: { identityKey: entry.key } })) throw conflict("This institution already exists.");
      return tx.institution.create({ data: { name: entry.name, identityKey: entry.key, slug, country: entry.country, countryCode: entry.countryCode,
        website: entry.websites[0] ?? null, defaultDomain, discoveredDomains: entry.domains, isApproved: true, approvedAt: new Date(), approvedByUserId: adminId,
        // Said here because the column's default is LIVE, which would open student sign-up before the school is onboarded.
        stage: "SETUP" } });
    });
    invalidateInstitutionSignupCache(institution.id);
    return institution;
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw conflict("This institution already exists.");
    throw error;
  }
}

export async function listInstitutions(query: string, page: number) {
  if (query.length > 100 || !Number.isSafeInteger(page) || page < 1 || page > 10000) throw badRequest("Invalid search or page.");
  const where = query ? { name: { contains: query, mode: "insensitive" as const } } : {};
  const [institutions, filteredTotal, total, active, domains] = await Promise.all([
    prisma.institution.findMany({ where, orderBy: { name: "asc" }, skip: (page - 1) * INSTITUTIONS_PAGE_SIZE, take: INSTITUTIONS_PAGE_SIZE, include: { roleDomains: true, _count: { select: { memberships: true } } } }),
    prisma.institution.count({ where }), prisma.institution.count({ where: { isApproved: true } }),
    prisma.institution.count({ where: { isApproved: true, isActive: true } }), prisma.institutionRoleDomain.count(),
  ]);
  return { institutions, filteredTotal, page, pageSize: INSTITUTIONS_PAGE_SIZE, stats: { total, active, suspended: total - active, domains } };
}

export async function updateInstitution(id: string, body: Record<string, unknown>, actorId?: string) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Invalid request body.");
  if (!await prisma.institution.findUnique({ where: { id }, select: { id: true } })) throw notFound("Institution not found.");
  if (body.action === "domain") {
    const role = institutionRole(body.role);
    if (body.customDomain === null || body.customDomain === "") {
      await prisma.institutionRoleDomain.deleteMany({ where: { institutionId: id, role } });
    } else {
      const customDomain = normalizeDomain(body.customDomain);
      await prisma.institutionRoleDomain.upsert({ where: { institutionId_role: { institutionId: id, role } }, create: { institutionId: id, role, customDomain }, update: { customDomain } });
    }
  } else if (body.action === "details") {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > 200) throw badRequest("Enter an institution name (at most 200 characters).");
    const website = body.website === "" || body.website === null ? null : safeWebsite(body.website);
    if (body.website && !website) throw badRequest("Enter a valid official website.");
    await prisma.institution.update({ where: { id }, data: { name, defaultDomain: normalizeDomain(body.defaultDomain), website } });
  } else if (body.action === "modules") {
    // Module switches (roles plan, phase 3). Off hides the module and refuses its pages and APIs; nothing is deleted.
    const data: { elearningEnabled?: boolean; productivityEnabled?: boolean; marketplaceEnabled?: boolean } = {};
    for (const key of ["elearningEnabled", "productivityEnabled", "marketplaceEnabled"] as const) {
      if (body[key] !== undefined) {
        if (typeof body[key] !== "boolean") throw badRequest("Turn each module on or off.");
        data[key] = body[key] as boolean;
      }
    }
    if (!Object.keys(data).length) throw badRequest("Choose a module to turn on or off.");
    await prisma.$transaction(async tx => {
      const before = await tx.institution.findUniqueOrThrow({ where: { id }, select: { elearningEnabled: true, productivityEnabled: true, marketplaceEnabled: true } });
      await tx.institution.update({ where: { id }, data });
      if (actorId) await recordAudit(tx, { actorId, actorRole: "super_admin", institutionId: id, action: "INSTITUTION_MODULES_CHANGED", targetType: "Institution", targetId: id, before, after: { ...before, ...data } });
    });
  } else if (body.action === "status" && typeof body.isActive === "boolean") {
    await prisma.institution.update({ where: { id }, data: { isActive: body.isActive } });
  } else throw badRequest("Invalid institution update.");
  invalidateInstitutionSignupCache(id);
  return prisma.institution.findUnique({ where: { id }, include: { roleDomains: true } });
}
