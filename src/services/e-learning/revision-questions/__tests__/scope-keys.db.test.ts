import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { legacyScopeKey, schoolScopeKey } from "@/services/e-learning/revision-questions/policy";
import { rehashRevisionScopeKeys } from "@/services/e-learning/revision-questions/scope-keys";
import { teachingEventScenario } from "@tests/helpers/elearning-fixtures";

let scenario: Awaited<ReturnType<typeof teachingEventScenario>>, school: AcademicScope;
const ids: string[] = [];
before(async () => { scenario = await teachingEventScenario(); school = { institutionId: scenario.institutionId, db: scopeAcademicDatabase(scenario.institutionId) }; });
after(async () => { await elearningDb.revisionQuestion.deleteMany({ where: { id: { in: ids } } }); await elearningDb.$disconnect(); });

const parts = () => ({ subject: "Maths", curriculum: "Fixture", level: "100", language: "en", type: "short_answer", conceptKey: scenario.concept.conceptKey });
async function question(scopeKey: string) {
  const row = await school.db.revisionQuestion.create({ data: {
    conceptId: scenario.concept.id, scopeKey, canonicalHash: randomUUID(), canonicalText: "text", type: "short_answer", stem: "Stem?", options: [], correctAnswer: "A",
    explanation: "E.", difficulty: 0.5, bloomLevel: "remember", tags: [], subject: "Maths", curriculum: "Fixture", level: "100", topic: "T", language: "en", conceptTitle: "C", learningObjective: "L",
  } });
  ids.push(row.id); return row;
}

it("rewrites old keys to keys that include the school, only when the old key matches the row's own columns", async () => {
  const old = await question(legacyScopeKey(parts())), odd = await question(`odd-${randomUUID()}`);
  const dry = await rehashRevisionScopeKeys(school, { dryRun: true });
  assert.ok(dry.rehashed >= 1);
  assert.equal((await school.db.revisionQuestion.findUniqueOrThrow({ where: { id: old.id } })).scopeKey, old.scopeKey, "a dry run writes nothing");

  const applied = await rehashRevisionScopeKeys(school);
  assert.ok(applied.unmatched.includes(odd.id));
  assert.equal((await school.db.revisionQuestion.findUniqueOrThrow({ where: { id: old.id } })).scopeKey, schoolScopeKey(school.institutionId, parts()));
  assert.equal((await school.db.revisionQuestion.findUniqueOrThrow({ where: { id: odd.id } })).scopeKey, odd.scopeKey, "an unexpected key is left alone");

  const again = await rehashRevisionScopeKeys(school);
  assert.equal(again.rehashed, 0);
  assert.ok(again.alreadyDone >= 1);
});

it("the same question keys differ between schools", () => {
  assert.notEqual(schoolScopeKey("school-a", parts()), schoolScopeKey("school-b", parts()));
});
