// src/services/e-learning/tenancy/system-lookups.ts
//
// Narrow lookups for webhooks and workers (phase 2 plan, section 5): the school that owns one row, found by its
// ID. Only the school is returned; the caller then continues with systemAcademicDatabase(thatSchool), so the
// school always comes from our own row, never from a payload.

import { elearningDb } from "@/lib/database/elearning";

const lookups = {
  aiIngestTask: (documentId: string) => elearningDb.aiIngestTask.findUnique({ where: { documentId }, select: { institutionId: true } }),
  courseMaterial: (id: string) => elearningDb.courseMaterial.findUnique({ where: { id }, select: { institutionId: true } }),
  revisionTeachingEvent: (id: string) => elearningDb.revisionTeachingEvent.findUnique({ where: { id }, select: { institutionId: true } }),
  revisionReceipt: (idempotencyKey: string) => elearningDb.revisionWebhookIdempotency.findUnique({ where: { idempotencyKey }, select: { institutionId: true } }),
  learningLessonRun: (id: string) => elearningDb.learningLessonRun.findUnique({ where: { id }, select: { institutionId: true } }),
  revisionQuestion: (id: string) => elearningDb.revisionQuestion.findUnique({ where: { id }, select: { institutionId: true } }),
  revisionGenerationJob: (id: string) => elearningDb.revisionGenerationJob.findUnique({ where: { id }, select: { institutionId: true } }),
};

export type SystemLookup = keyof typeof lookups;

/** The owning school of one row, or null when the row doesn't exist or has no school yet. */
export async function schoolOfRow(kind: SystemLookup, id: string): Promise<string | null> {
  if (!id || id.length > 200) return null;
  return (await lookups[kind](id))?.institutionId ?? null;
}

/** For one-off scripts: each school that has revision questions, with how many (a null school counts rows without one). */
export async function revisionQuestionSchools() {
  const rows = await elearningDb.revisionQuestion.groupBy({ by: ["institutionId"], _count: { _all: true } });
  return rows.map((row) => ({ institutionId: row.institutionId, count: row._count._all }));
}

/** For one-off scripts: closes the E-Learning database connection when the script ends. */
export const disconnectAcademicDatabase = () => elearningDb.$disconnect();
