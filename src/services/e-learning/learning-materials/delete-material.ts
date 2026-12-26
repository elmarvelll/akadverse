// src/services/e-learning/learning-materials/delete-material.ts
//
// Delete the exact Storage object first, then persist AI cleanup before removing
// the material row. The durable task survives via its nullable relation.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { notFound } from "@/lib/service-error";
import { removeObject } from "@/lib/storage/supabase-storage";
import { requireLecturer } from "@/services/e-learning/shared/course-materials/offering-access";
import { removeMaterialFromAi } from "@/services/e-learning/ai-ingest/ingest-material";

export async function deleteMaterial(scope: AcademicScope, facultyUserId: string, materialId: string) {
  const m = await scope.db.courseMaterial.findUnique({ where: { id: materialId } });
  if (!m) throw notFound("That material doesn't exist.");
  await requireLecturer(scope, facultyUserId, m.courseOfferingId);
  await removeObject(m.storageBucket, m.storagePath); // storage first: if it fails, the record stays and nothing is orphaned
  await removeMaterialFromAi(scope, m);
  await scope.db.courseMaterial.deleteMany({ where: { id: m.id } });
  const cleanup = await scope.db.aiIngestTask.findUnique({ where: { documentId: m.id } });
  return { cleanupPending: cleanup?.operation === "DELETE" && cleanup.state !== "DONE" };
}
