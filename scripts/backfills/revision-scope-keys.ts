// scripts/backfills/revision-scope-keys.ts
//
// One-time step for phase 2 step 14: puts the school into every existing revision question's scope key, so
// due cards keep working once the new code is live. Run it right after that release; until then those
// students' existing cards are hidden, not lost. Safe to run again: rows already done are skipped.
//
//   npm run elearning:revision-scope-keys             # show what would change
//   npm run elearning:revision-scope-keys -- --apply  # change it
//
// It prints the database host first. For any host that isn't this machine, --apply asks you to type the
// host before anything is written (scripts/admin/guard.ts).

import { elearningDb } from "@/lib/database/elearning";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { rehashRevisionScopeKeys } from "@/services/e-learning/revision-questions/scope-keys";
import { askVisible, confirmDatabaseHost, databaseHost } from "../admin/guard";

async function main() {
  const apply = process.argv.includes("--apply");
  const host = databaseHost(process.env.ELEARNING_DATABASE_URL);
  console.log(`E-Learning database: ${host}${apply ? "" : " (dry run: nothing is written)"}`);
  if (apply) await confirmDatabaseHost(host, askVisible, process.stdin.isTTY === true, "ELEARNING_DATABASE_URL");

  const schools = await elearningDb.revisionQuestion.groupBy({ by: ["institutionId"], _count: { _all: true } });
  for (const { institutionId, _count } of schools) {
    if (!institutionId) { console.log(`  ${_count._all} question(s) without a school: left alone, check them by hand.`); continue; }
    const tally = await rehashRevisionScopeKeys({ institutionId, db: systemAcademicDatabase(institutionId, "revision scope keys") }, { dryRun: !apply });
    console.log(`  ${institutionId}: ${tally.rehashed} ${apply ? "rehashed" : "to rehash"}, ${tally.alreadyDone} already done, ${tally.unmatched.length} unmatched${tally.unmatched.length ? ` (${tally.unmatched.slice(0, 5).join(", ")}${tally.unmatched.length > 5 ? ", ..." : ""})` : ""}`);
  }
}

main()
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => elearningDb.$disconnect());
