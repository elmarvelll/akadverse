import "@tests/helpers/env";
import { before, mock, test } from "node:test";
import assert from "node:assert/strict";
let reads = 0;
let row: Record<string, unknown> | null = null;
mock.module("@/lib/database/elearning", { namedExports: { elearningDb: { learningSnapshot: { findUnique: async (query: unknown) => { reads++; assert.deepEqual(query, { where: { studentId_offeringId: { studentId: "student", offeringId: "offering" } } }); return row; } } } } });
let snapshot: typeof import("@/services/e-learning/learning-ai/snapshot");
// The request's school client; here the mocked client above.
let school: Parameters<typeof import("@/services/e-learning/learning-ai/snapshot").preparedLearningSnapshot>[0];
before(async () => { snapshot = await import("@/services/e-learning/learning-ai/snapshot"); school = { institutionId: "school", db: (await import("@/lib/database/elearning")).elearningDb } as never; });
test("chat snapshot retrieval is exactly one indexed read, even when missing", async () => {
  reads = 0; row = null;
  assert.equal((await snapshot.preparedLearningSnapshot(school, "student", "offering")).stale, true); assert.equal(reads, 1);
  row = { snapshot: { concepts: [{ id: "canonical", mastery: "DEVELOPING" }] }, dirty: false, version: 3, preparedVersion: 3, preparedAt: new Date() };
  reads = 0; assert.equal((await snapshot.preparedLearningSnapshot(school, "student", "offering")).stale, false); assert.equal(reads, 1);
});
test("dirty/version-mismatched or aged snapshots are never advertised fresh", async () => {
  for (const patch of [{ dirty: true }, { preparedVersion: 2 }, { preparedAt: new Date(0) }]) {
    row = { snapshot: {}, dirty: false, version: 3, preparedVersion: 3, preparedAt: new Date(), ...patch };
    assert.equal((await snapshot.preparedLearningSnapshot(school, "student", "offering")).stale, true);
  }
});
