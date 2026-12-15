/** Dry-run by default. Explicitly reviewed IDs only. Never changes credentials. */
import { readFileSync } from "node:fs";
import { prisma } from "../src/lib/prisma";
import { elearningDb } from "../src/lib/db/elearning";
import { ACCOUNT_TYPES } from "../src/lib/account-domains";
import { identityKey, LEGACY_WORKSPACE_KEY } from "../services/institutions/policy";

async function main() {
  const apply = process.argv.includes("--apply");
  const manifestArg = process.argv.find(a => a.startsWith("--manifest="));
  if (!manifestArg) throw new Error("Supply --manifest=/path/to/reviewed-user-ids.json (an array of user IDs). Default is dry-run.");
  const ids: unknown = JSON.parse(readFileSync(manifestArg.slice(11), "utf8"));
  if (!Array.isArray(ids) || ids.some(id => typeof id !== "string" || !id) || ids.length > 10000) throw new Error("Invalid reviewed ID manifest.");
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate reviewed IDs.");
  if (apply) {
    for (const key of ["DATABASE_URL", "DIRECT_URL", "ELEARNING_DATABASE_URL", "ELEARNING_DIRECT_URL"]) {
      const value = process.env[key];
      if (!value || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(value).hostname)) throw new Error("Apply is restricted to explicitly local databases. Use reviewed deployment procedures for production.");
    }
    if (!process.argv.includes("--confirm-legacy-workspace")) throw new Error("Review ownership of the entire existing academic workspace, then supply --confirm-legacy-workspace.");
  }
  const key = identityKey("Covenant University", "NG");
  const existingInstitution = await prisma.institution.findUnique({ where: { identityKey: key } });
  const reviewed: { userId: string; role: "student" | "faculty" | "hod" | "dapu" }[] = [];
  let ambiguous = 0;
  for (const userId of ids as string[]) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true, email: true, institutionMembership: true } });
    const type = ACCOUNT_TYPES.find(t => t.role === user?.role);
    if (!user || !type || user.email.split("@").length !== 2 || user.email.split("@")[1].toLowerCase() !== type.domain.toLowerCase() ||
      (user.institutionMembership && user.institutionMembership.institutionId !== existingInstitution?.id)) { ambiguous++; continue; }
    const hasProfile = user.role === "student" ? await elearningDb.studentProfile.count({ where: { userId } }) :
      user.role === "faculty" ? await elearningDb.facultyProfile.count({ where: { userId } }) :
      user.role === "hod" ? await elearningDb.hodProfile.count({ where: { userId } }) : await elearningDb.dapuProfile.count({ where: { userId } });
    if (!hasProfile) { ambiguous++; continue; }
    reviewed.push({ userId, role: type.role });
  }
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", reviewed: ids.length, eligible: reviewed.length, ambiguous, existingInstitution: !!existingInstitution }));
  if (!apply) return;
  if (ambiguous) throw new Error("Resolve ambiguous records before applying. No writes performed.");
  await prisma.$transaction(async tx => {
    const institution = await tx.institution.upsert({ where: { identityKey: key }, update: {}, create: {
      name: "Covenant University", identityKey: key, slug: "covenant-university-ng", country: "Nigeria", countryCode: "NG",
      defaultDomain: "covenantuniversity.edu.ng", discoveredDomains: ["covenantuniversity.edu.ng"], website: "https://www.covenantuniversity.edu.ng/",
      isApproved: true, approvedAt: new Date(),
    } });
    if (!institution.isApproved || !institution.isActive) throw new Error("Legacy institution must be active and approved.");
    await tx.institution.update({ where: { id: institution.id }, data: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
    for (const type of ACCOUNT_TYPES) await tx.institutionRoleDomain.upsert({ where: { institutionId_role: { institutionId: institution.id, role: type.role } }, update: {}, create: { institutionId: institution.id, role: type.role, customDomain: type.domain.toLowerCase() } });
    for (const user of reviewed) await tx.institutionMembership.upsert({ where: { userId: user.userId }, update: {}, create: {
      userId: user.userId, institutionId: institution.id, requestedRole: user.role, emailVerifiedAt: new Date(),
    } });
  });
  console.log("Reviewed memberships linked. Existing credentials and academic records preserved.");
}
main().catch(() => { console.error("Institution backfill failed. Check local database availability, manifest and ownership review; no record details are logged."); process.exitCode = 1; }).finally(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });
