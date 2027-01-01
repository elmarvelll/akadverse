// tests/helpers/institution-fixtures.ts
//
// The one place database tests get fake institutions from, so every fake school is obviously fake and easy to review:
//   - names are "Test University <label> <tag>", never a real university;
//   - domains end in ".test", a name reserved worldwide for testing (RFC 2606 / RFC 6761) that can never be a real school
//     or mailbox, so a test can never email a real person;
//   - every record carries a per-run tag, and removeTestData(tag) deletes the users, sign-ups and institutions it marks
//     when the test file finishes. (setup-test-db.mjs also empties the whole test database before each run.)

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";

type InstitutionData = Parameters<typeof prisma.institution.create>[0]["data"];

/** A short random tag that marks everything one test file creates. */
export const testTag = () => randomUUID().slice(0, 8);

/** A reserved, never-real email domain for a test, e.g. testDomain("university-a", tag) -> "university-a-1a2b3c4d.test". */
export const testDomain = (label: string, tag: string) => `${label}-${tag}.test`.toLowerCase();

/** The fields of a fake, approved Nigerian institution (no row is written). */
export function testInstitutionData(tag: string, label: string, overrides: Partial<InstitutionData> = {}): InstitutionData {
  const slug = `test-university-${label}-${tag}`.toLowerCase();
  return {
    name: `Test University ${label} ${tag}`,
    identityKey: `TEST:${slug}`,
    slug,
    country: "Nigeria",
    countryCode: "NG",
    defaultDomain: testDomain(`university-${label}`, tag),
    discoveredDomains: [],
    isApproved: true,
    ...overrides,
  };
}

/** Creates a fake, approved Nigerian institution marked with `tag`. */
export function createTestInstitution(tag: string, label: string, overrides: Partial<InstitutionData> = {}) {
  return prisma.institution.create({ data: testInstitutionData(tag, label, overrides) });
}

/**
 * Deletes what a test file created under `tag`: users whose email contains it or who belong to one of its institutions
 * (their memberships and notifications go with them), university requests, pending sign-ups, role-domain overrides and
 * the institutions.
 */
export async function removeTestData(tag: string) {
  const institutions = await prisma.institution.findMany({ where: { identityKey: { contains: tag } }, select: { id: true } });
  const institutionIds = institutions.map((institution) => institution.id);
  // University requests point at their institution (Restrict), so they go first.
  await prisma.institutionRequest.deleteMany({ where: { OR: [{ email: { contains: tag } }, { institutionId: { in: institutionIds } }] } });
  await prisma.user.deleteMany({
    where: { OR: [{ email: { contains: tag } }, { institutionMembership: { institutionId: { in: institutionIds } } }] },
  });
  await prisma.pendingSignup.deleteMany({ where: { email: { contains: tag } } });
  await prisma.institutionRoleDomain.deleteMany({ where: { institutionId: { in: institutionIds } } });
  await prisma.institution.deleteMany({ where: { id: { in: institutionIds } } });
}
