// scripts/backfills/hod-responsibility.ts
//
// One-time step for phase 5 (roles plan): HOD becomes a responsibility on a lecturer account. Run it right after
// the phase 5 release. Until then old HOD accounts keep working as they are. Safe to run again.
//
//   npm run elearning:hod-responsibility             # show what would change
//   npm run elearning:hod-responsibility -- --apply  # change it
//
// It prints both database hosts first. For any host that isn't this machine, --apply asks you to type the host
// before anything is written (scripts/admin/guard.ts).

import { prisma } from "@/lib/database/prisma";
import { disconnectAcademicDatabase } from "@/services/e-learning/tenancy/system-lookups";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { convertHodAccounts } from "@/services/e-learning/hod-appointments/convert-hod-accounts";
import { askVisible, confirmDatabaseHost, databaseHost } from "../admin/guard";

async function main() {
  const apply = process.argv.includes("--apply");
  const coreHost = databaseHost(process.env.DATABASE_URL);
  const elearningHost = databaseHost(process.env.ELEARNING_DATABASE_URL);
  console.log(`Core database: ${coreHost}\nE-Learning database: ${elearningHost}${apply ? "" : "\n(dry run: nothing is written)"}`);
  if (apply) {
    await confirmDatabaseHost(coreHost, askVisible, process.stdin.isTTY === true, "DATABASE_URL");
    await confirmDatabaseHost(elearningHost, askVisible, process.stdin.isTTY === true, "ELEARNING_DATABASE_URL");
  }
  const schools = await prisma.institutionMembership.groupBy({ by: ["institutionId"], where: { OR: [{ requestedRole: "hod" }, { user: { role: "hod" } }, { staffStatus: "PENDING" }] } });
  for (const { institutionId } of schools) {
    const tally = await convertHodAccounts({ institutionId, db: systemAcademicDatabase(institutionId, "HOD conversion") }, { dryRun: !apply });
    console.log(`  ${institutionId}: ${tally.converted.length} HOD account(s) ${apply ? "converted" : "to convert"}, ${tally.pendingSwapped.length} waiting HOD sign-up(s) ${apply ? "made lecturers" : "to make lecturers"}, ${tally.skipped.length} to check by hand`);
    for (const item of tally.skipped) console.log(`    check ${item.userId}: ${item.why}`);
  }
}

main()
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => Promise.all([prisma.$disconnect(), disconnectAcademicDatabase()]));
