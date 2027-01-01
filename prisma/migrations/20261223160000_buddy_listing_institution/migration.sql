-- Phase 2 step 1 (todo/phase-2-academic-separation.md). Adds only: Buddy listings get the
-- creator's school, so they can be shown within one school. NULL for every existing
-- listing until `npm run elearning:ownership` fills it in.
ALTER TABLE "BuddyListing" ADD COLUMN "institutionId" TEXT;

CREATE INDEX "BuddyListing_institutionId_kind_status_createdAt_idx" ON "BuddyListing"("institutionId", "kind", "status", "createdAt");

-- Institutions are never hard-deleted; refuse rather than lose a listing's school.
ALTER TABLE "BuddyListing" ADD CONSTRAINT "BuddyListing_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
