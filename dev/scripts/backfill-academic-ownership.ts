/** Local-only apply. Supply a private, explicitly reviewed academic graph manifest. */
import { readFileSync } from "node:fs";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { backfillAcademicOwnership, parseOwnershipManifest } from "../services/e-learning/backfill.service";

async function main() {
  const apply = process.argv.includes("--apply");
  if (apply) {
    if (!process.argv.includes("--confirm-ownership-review")) throw new Error("Explicit ownership review confirmation is required.");
    for (const name of ["DATABASE_URL", "DIRECT_URL", "ELEARNING_DATABASE_URL", "ELEARNING_DIRECT_URL"]) {
      const value = process.env[name];
      if (!value || !["127.0.0.1", "localhost", "[::1]"].includes(new URL(value).hostname)) throw new Error("Apply is restricted to local databases.");
    }
  }
  const institutionId = process.argv.find(arg => arg.startsWith("--institution-id="))?.slice(17);
  if (!institutionId) throw new Error("Supply --institution-id=<reviewed-institution-id>.");
  const file = process.argv.find(arg => arg.startsWith("--manifest="))?.slice(11);
  if (!file) throw new Error("Supply a private --manifest=/path/to/reviewed-academic-records.json.");
  const manifest = parseOwnershipManifest(JSON.parse(readFileSync(file, "utf8")));
  if (manifest.institutionId !== institutionId) throw new Error("The explicit institution ID must match the reviewed manifest.");
  const institution = await prisma.institution.findUnique({ where: { id: institutionId }, select: { isApproved: true, isActive: true } });
  if (!institution?.isApproved || !institution.isActive) throw new Error("The reviewed institution must exist and be active and approved.");
  // Validate the entire graph before writes; dry-run returns user references privately.
  const plan = await backfillAcademicOwnership(manifest);
  for (const userId of plan.referencedUserIds) {
    const member = await prisma.institutionMembership.findUnique({ where: { userId } });
    if (!member?.isActive || !member.emailVerifiedAt || member.institutionId !== manifest.institutionId) throw new Error("A referenced academic user requires reviewed institutional membership.");
  }
  const result = apply ? await backfillAcademicOwnership(manifest, true) : plan;
  console.log(JSON.stringify({ mode: result.mode, reviewedRecords: result.reviewedRecords, models: result.models, referencedUsers: result.referencedUserIds.length, featureEnablementChanged: false }));
}
main().catch(() => { console.error("Academic ownership backfill refused or failed. Review database configuration, graph completeness and memberships; no private records are logged."); process.exitCode = 1; }).finally(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });
