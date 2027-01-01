// src/services/institutions/onboarding/cleanup.service.ts
//
// Deletes university requests that were started but never sent (status DRAFT) once nobody has touched them for
// DRAFT_RETENTION_MS: the email, the answers, every uploaded file and the stored code emails. Requests that were sent,
// rejected or approved are never deleted here. Run daily by /api/cron/onboarding-cleanup; safe to run twice. Also deletes
// one draft at once when its owner leaves /onboard through "Back to sign in".

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { removeFolder } from "@/lib/storage/supabase-storage";
import { DRAFT_RETENTION_MS, onboardingBucket } from "@/services/institutions/onboarding/config";

const BATCH = 500;

/** Deletes one draft and everything stored with it, if it still matches `where`. Throws, deleting nothing, if storage fails. */
async function deleteDraft(id: string, where: Prisma.InstitutionRequestWhereInput) {
  // Files first: if storage fails, the draft stays and can be deleted again, so no file is left without an owner.
  await removeFolder(onboardingBucket(), id);
  return prisma.$transaction(async (tx) => {
    const gone = await tx.institutionRequest.deleteMany({ where: { ...where, id } });
    if (gone.count) await tx.emailDelivery.deleteMany({ where: { dedupeKey: { startsWith: `onboarding-code:${id}:` } } });
    return gone.count > 0;
  });
}

/** The requester chose to leave and clear their data. A request that was ever sent is kept: it's part of the review's record. */
export async function discardDraft(id: string) {
  const draft = await prisma.institutionRequest.findFirst({ where: { id, status: "DRAFT" }, select: { id: true } });
  return draft ? deleteDraft(id, { status: "DRAFT" }) : false;
}

export async function deleteAbandonedDrafts(now = new Date()) {
  const abandoned = { status: "DRAFT" as const, updatedAt: { lt: new Date(now.getTime() - DRAFT_RETENTION_MS) } };
  const drafts = await prisma.institutionRequest.findMany({ where: abandoned, orderBy: { updatedAt: "asc" }, take: BATCH, select: { id: true } });
  let deleted = 0, failed = 0;
  for (const { id } of drafts) {
    try {
      // The same conditions again, in case the person came back in the meantime.
      if (await deleteDraft(id, abandoned)) deleted++;
    } catch (error) {
      failed++;
      console.error("[onboarding] abandoned draft not deleted; will retry", { id, error: error instanceof Error ? error.message : "unknown" });
    }
  }
  return { deleted, failed };
}
