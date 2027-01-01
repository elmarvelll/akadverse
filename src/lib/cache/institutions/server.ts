import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/database/prisma";
import { badRequest, forbidden } from "@/lib/service-error";
import { registrationInstitution } from "@/services/institutions/access";
import { SIGNUP_STAGES, type SignupAudience } from "@/services/institutions/policy";
import { getSignupOptionsSnapshot } from "@/services/e-learning/student-management/signup-academics.service";
import { academicOptionsTag, institutionAcademicsTag, institutionConfigurationsTag, institutionConfigurationTag, institutionListTag, signupCacheScope } from "./tags.server";
import type { AcademicSignupOptions, InstitutionConfiguration } from "./types";

const readListPage = unstable_cache(async (page: number, audience: SignupAudience) => {
  const rows = await prisma.institution.findMany({
    // Only schools whose stage accepts this audience (students: LIVE; staff: STAFF_OPEN or LIVE).
    where: { isApproved: true, isActive: true, stage: { in: [...SIGNUP_STAGES[audience]] } },
    orderBy: [{ name: "asc" }, { id: "asc" }], skip: (page - 1) * 50, take: 51,
    select: { id: true, name: true, country: true },
  });
  return { institutions: rows.slice(0, 50), hasMore: rows.length > 50 };
}, ["signup-institution-list-v2", signupCacheScope], { tags: [institutionListTag], revalidate: false });

export function getCachedInstitutionListPage(page: number, audience: SignupAudience = "student") {
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000) throw badRequest("Invalid institution page.");
  if (audience !== "student" && audience !== "staff") throw badRequest("Invalid sign-up audience.");
  return readListPage(page, audience);
}
function validateId(id: string) {
  if (!id || id.length > 100 || id !== id.trim()) throw badRequest("Select an approved institution.");
}
export function getCachedInstitutionConfiguration(id: string): Promise<InstitutionConfiguration> {
  validateId(id);
  return unstable_cache(() => getCurrentInstitutionConfiguration(id), ["signup-institution-config-v3", signupCacheScope, id], {
    tags: [institutionConfigurationsTag, institutionConfigurationTag(id)], revalidate: false,
  })();
}
/** Signup must reflect domain changes even when they were made outside the app's cache invalidation. */
export async function getCurrentInstitutionConfiguration(id: string): Promise<InstitutionConfiguration> {
  validateId(id);
  const row = await prisma.institution.findUnique({ where: { id }, include: { roleDomains: true } });
  if (!row?.isApproved || !row.isActive) throw forbidden("This institution is not accepting registrations.");
  return { id: row.id, name: row.name, defaultDomain: row.defaultDomain,
    roleDomains: Object.fromEntries(row.roleDomains.map(item => [item.role, item.customDomain])),
    academicAvailable: row.elearningEnabled === true, stage: row.stage, supportEmail: row.supportEmail };
}
class UnownedAcademicOptions extends Error {
  constructor(readonly options: AcademicSignupOptions) { super("Academic ownership is not ready for caching."); }
}
/** Public choices only. Authorization continues to read the current database. */
export async function getCachedAcademicSignupOptions(id: string) {
  validateId(id);
  try {
    const options = await unstable_cache(async () => {
      const snapshot = await getSignupOptionsSnapshot(id);
      // A thrown result is not persisted in Next's Data Cache. Preserve the
      // current uncached legacy response until the ownership TODO is complete.
      if (!snapshot.cacheable) throw new UnownedAcademicOptions(snapshot.options);
      return snapshot.options;
    }, ["signup-academic-options-v2", signupCacheScope, id], {
      tags: [academicOptionsTag, institutionAcademicsTag(id)], revalidate: false,
    })();
    return { ...options, cacheable: true };
  } catch (error) {
    if (error instanceof UnownedAcademicOptions) return { ...error.options, cacheable: false };
    throw error;
  }
}

export async function getCachedStudentSignupOptions(institutionId?: string) {
  // Permission/config checks are deliberately outside the persistent cache.
  const { institution, domain, academicAvailable } = await registrationInstitution(institutionId, "student");
  if (!academicAvailable) return { colleges: [], departments: [], programmes: [], levels: [], studentDomain: domain, academicAvailable: false, cacheable: false };
  return { ...(await getCachedAcademicSignupOptions(institution.id)), studentDomain: domain, academicAvailable: true };
}
