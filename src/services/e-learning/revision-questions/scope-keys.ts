// src/services/e-learning/revision-questions/scope-keys.ts
//
// One-time rehash for phase 2 step 14: revision question scope keys now include the school. Existing questions
// were saved with the old key (no school); this rewrites them, one school at a time, so their students' due cards
// keep matching. A row is changed only when its stored key is exactly the old key worked out from its own
// columns; rows already rehashed are skipped, and anything else is counted and left alone for a person to check.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { legacyScopeKey, schoolScopeKey } from "@/services/e-learning/revision-questions/policy";

export type RehashTally = { rehashed: number; alreadyDone: number; unmatched: string[] };

export async function rehashRevisionScopeKeys(scope: AcademicScope, options: { dryRun?: boolean } = {}): Promise<RehashTally> {
  const tally: RehashTally = { rehashed: 0, alreadyDone: 0, unmatched: [] };
  let cursor: string | undefined;
  for (;;) {
    const rows = await scope.db.revisionQuestion.findMany({
      take: 200, orderBy: { id: "asc" }, ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: { id: true, scopeKey: true, subject: true, curriculum: true, level: true, language: true, type: true, concept: { select: { conceptKey: true } } },
    });
    if (!rows.length) return tally;
    cursor = rows[rows.length - 1].id;
    for (const row of rows) {
      const parts = { subject: row.subject, curriculum: row.curriculum, level: row.level, language: row.language, type: row.type, conceptKey: row.concept.conceptKey };
      const next = schoolScopeKey(scope.institutionId, parts);
      if (row.scopeKey === next) { tally.alreadyDone++; continue; }
      if (row.scopeKey !== legacyScopeKey(parts)) { tally.unmatched.push(row.id); continue; }
      if (!options.dryRun) await scope.db.revisionQuestion.updateMany({ where: { id: row.id, scopeKey: row.scopeKey }, data: { scopeKey: next } });
      tally.rehashed++;
    }
  }
}
