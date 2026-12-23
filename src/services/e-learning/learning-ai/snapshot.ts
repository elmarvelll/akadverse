import { elearningDb } from "@/lib/database/elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { isObject } from "@/services/e-learning/learning-ai/capabilities";
import { json } from "@/services/e-learning/learning-ai/plans";
export const SNAPSHOT_MAX_BYTES = 8192;
// `tx`: a transaction on the student's school client.
export async function dirtySnapshot(tx: Pick<AcademicTransaction, "learningSnapshot">, studentId: string, offeringId: string) {
  await tx.learningSnapshot.upsert({ where: { studentId_offeringId: { studentId, offeringId } }, create: { studentId, offeringId, snapshot: {}, version: 1 }, update: { dirty: true, version: { increment: 1 } } });
}
export function boundedSnapshot(value: Record<string, unknown>, max = SNAPSHOT_MAX_BYTES) {
  const result = { ...value, concepts: Array.isArray(value.concepts) ? [...value.concepts] : [] };
  while (Buffer.byteLength(JSON.stringify(result), "utf8") > max && result.concepts.length) result.concepts.pop();
  if (Buffer.byteLength(JSON.stringify(result), "utf8") > max) return { schema_version: "1", stale: true, concepts: [] };
  return result;
}
/** Single indexed lookup only; never rebuild from history on a chat request. */
export async function preparedLearningSnapshot(scope: AcademicScope, studentId: string, offeringId: string) {
  const row = await scope.db.learningSnapshot.findUnique({ where: { studentId_offeringId: { studentId, offeringId } } });
  const stale = !row || row.dirty || row.preparedVersion !== row.version || !row.preparedAt || Date.now() - row.preparedAt.getTime() > 15 * 60_000;
  return { ...(row && isObject(row.snapshot) ? row.snapshot : { schema_version: "1", concepts: [] }), stale };
}
// Queue sweep (scripts/architecture/elearning-access.json): dirty snapshots are found and saved on the global
// client, with a version fence; each one's evidence is read on its school's client. Rows without a school are skipped.
export async function refreshLearningSnapshots(limit = 5) {
  const rows = await elearningDb.learningSnapshot.findMany({ where: { dirty: true, institutionId: { not: null } }, orderBy: { updatedAt: "asc" }, take: limit });
  let refreshed = 0;
  // Loaded here so the chat path above stays one plain read.
  const { systemAcademicDatabase } = await import("@/services/e-learning/tenancy/database");
  for (const row of rows) {
    const db = systemAcademicDatabase(row.institutionId, "learning snapshot");
    const runs = await db.learningLessonRun.findMany({ where: { studentId: row.studentId, offeringId: row.offeringId }, select: { planId: true, currentConceptId: true, status: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 5 });
    const plans = runs.map(r => r.planId);
    const [mastery, coverage] = await Promise.all([
      db.learningMastery.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { updatedAt: "desc" }, take: 30, select: { conceptId: true, planId: true, status: true, pendingReview: true, policyVersion: true } }),
      db.learningCoverage.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { deliveredAt: "desc" }, take: 30, select: { conceptId: true, planId: true } }),
    ]);
    const concepts = mastery.sort((a, b) => Number(runs.some(r => r.currentConceptId === b.conceptId)) - Number(runs.some(r => r.currentConceptId === a.conceptId)) || a.conceptId.localeCompare(b.conceptId)).map(m => ({ concept_id: m.conceptId, plan_id: m.planId, mastery: m.status, needs_review: m.pendingReview, policy_version: m.policyVersion, coverage: coverage.some(c => c.planId === m.planId && c.conceptId === m.conceptId) ? "EXPLAINED" : "NOT_EXPLAINED" }));
    const snapshot = boundedSnapshot({ schema_version: "1", scope: row.offeringId, version: row.version, stale: false, retention_is_mastery: false, runs: runs.map(r => ({ plan_id: r.planId, current_concept_id: r.currentConceptId, status: r.status })), concepts });
    const saved = await elearningDb.learningSnapshot.updateMany({ where: { id: row.id, version: row.version }, data: { snapshot: json(snapshot), dirty: false, preparedVersion: row.version, preparedAt: new Date() } });
    refreshed += saved.count;
  }
  return refreshed;
}
