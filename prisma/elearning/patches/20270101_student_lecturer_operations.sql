-- Additive, repeatable. Existing DAPU announcements retain their current audience.
BEGIN;
ALTER TABLE "AcademicAnnouncement" ADD COLUMN IF NOT EXISTS "authorRole" TEXT NOT NULL DEFAULT 'dapu';
ALTER TABLE "AcademicAnnouncement" ADD COLUMN IF NOT EXISTS "targeting" JSONB NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS "AcademicAnnouncementRead" (
 "id" TEXT PRIMARY KEY,
 "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
 "announcementId" TEXT NOT NULL,
 "userId" TEXT NOT NULL,
 "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AcademicAnnouncementRead_institutionId_id_key" UNIQUE ("institutionId", "id"),
 CONSTRAINT "AcademicAnnouncementRead_institutionId_announcementId_userI_key" UNIQUE ("institutionId", "announcementId", "userId"),
 CONSTRAINT "AcademicAnnouncementRead_institutionId_announcementId_fkey" FOREIGN KEY ("institutionId", "announcementId") REFERENCES "AcademicAnnouncement"("institutionId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "AcademicAnnouncementRead_institutionId_userId_idx" ON "AcademicAnnouncementRead"("institutionId", "userId");
ALTER TABLE "AcademicAnnouncementRead" ENABLE ROW LEVEL SECURITY;
COMMIT;
