/** Dry-run by default. Existing institution and explicitly reviewed user IDs only. */
import { readFileSync } from "node:fs";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { backfillInstitutionMemberships } from "../services/institutions/membership-backfill.service";

async function main() {
  const apply = process.argv.includes("--apply");
  const institutionId = process.argv.find(a => a.startsWith("--institution-id="))?.slice(17);
  const manifest = process.argv.find(a => a.startsWith("--manifest="))?.slice(11);
  if (!institutionId || !manifest) throw new Error("Supply --institution-id=<existing-id> and --manifest=/path/to/reviewed-user-ids.json. Default is dry-run.");
  if (apply) {
    for (const key of ["DATABASE_URL", "DIRECT_URL", "ELEARNING_DATABASE_URL", "ELEARNING_DIRECT_URL"]) {
      const value = process.env[key];
      if (!value || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(value).hostname)) throw new Error("Apply is restricted to explicitly local databases. Use reviewed deployment procedures for production.");
    }
    if (!process.argv.includes("--confirm-membership-review")) throw new Error("Explicit membership review confirmation is required.");
  }
  console.log(JSON.stringify(await backfillInstitutionMemberships(institutionId, JSON.parse(readFileSync(manifest, "utf8")), apply)));
}
main().catch(() => { console.error("Institution backfill refused. Check the explicit institution ID, manifest, database configuration, and membership review; private records are not logged."); process.exitCode = 1; }).finally(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });
