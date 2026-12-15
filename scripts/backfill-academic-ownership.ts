/** Local-only apply. Supply a private, explicitly reviewed academic graph manifest. */
import { readFileSync } from "node:fs";
import { prisma } from "../src/lib/prisma";
import { elearningDb } from "../src/lib/db/elearning";
import { LEGACY_WORKSPACE_KEY } from "../services/institutions/policy";
import { backfillAcademicOwnership, parseOwnershipManifest } from "../services/e-learning/tenancy/backfill";

async function main() {
  const apply = process.argv.includes("--apply");
  if (apply) {
    if (!process.argv.includes("--confirm-ownership-review")) throw new Error("Explicit ownership review confirmation is required.");
    for (const name of ["DATABASE_URL", "DIRECT_URL", "ELEARNING_DATABASE_URL", "ELEARNING_DIRECT_URL"]) {
      const value = process.env[name];
      if (!value || !["127.0.0.1", "localhost", "[::1]"].includes(new URL(value).hostname)) throw new Error("Apply is restricted to local databases.");
    }
  }
  const file = process.argv.find(arg => arg.startsWith("--manifest="))?.slice(11);
  if (!file) throw new Error("Supply a private --manifest=/path/to/reviewed-academic-records.json.");
  const manifest = parseOwnershipManifest(JSON.parse(readFileSync(file, "utf8")));
  const institution = await prisma.institution.findUnique({ where: { id: manifest.institutionId }, select: { isApproved: true, isActive: true, legacyWorkspaceKey: true } });
  if (!institution?.isApproved || !institution.isActive || institution.legacyWorkspaceKey !== LEGACY_WORKSPACE_KEY) throw new Error("This rollout only backfills the reviewed existing academic workspace.");
  // Validate the entire graph before writes; dry-run returns user references privately.
  const plan = await backfillAcademicOwnership(manifest);
  for (const userId of plan.referencedUserIds) {
    const member = await prisma.institutionMembership.findUnique({ where: { userId } });
    if (!member?.isActive || !member.emailVerifiedAt || member.institutionId !== manifest.institutionId) throw new Error("A referenced academic user requires reviewed institutional membership.");
  }
  const result = apply ? await backfillAcademicOwnership(manifest, true) : plan;
  console.log(JSON.stringify({ mode: result.mode, reviewedRecords: result.reviewedRecords, models: result.models, referencedUsers: result.referencedUserIds.length, workspaceEnabled: false }));
}
main().catch(() => { console.error("Academic ownership backfill refused or failed. Review database configuration, graph completeness and memberships; no private records are logged."); process.exitCode = 1; }).finally(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });
