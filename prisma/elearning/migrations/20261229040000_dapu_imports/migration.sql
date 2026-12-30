-- Semester imports: additive tables/columns; legacy calendars retain a null semester.
-- Apply after existing academic ownership/operation patches. No data deletion.
BEGIN;
-- AlterEnum
ALTER TYPE "DayOfWeek" ADD VALUE IF NOT EXISTS 'SUNDAY';

-- Replace the old session-wide uniqueness, including its SQL constraint form.
ALTER TABLE "AcademicCalendar" DROP CONSTRAINT IF EXISTS "AcademicCalendar_institutionId_academicSessionId_key";
DROP INDEX IF EXISTS "AcademicCalendar_institutionId_academicSessionId_key";

-- AlterTable
ALTER TABLE "AcademicWorkspace" ADD COLUMN IF NOT EXISTS "timeZone" TEXT NOT NULL DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS "timetableWeekendDays" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "TimetableEntry" ADD COLUMN IF NOT EXISTS "endMinutes" INTEGER,
ADD COLUMN IF NOT EXISTS "lecturerUserIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS "sourceCell" TEXT,
ADD COLUMN IF NOT EXISTS "startMinutes" INTEGER,
ADD COLUMN IF NOT EXISTS "venueId" TEXT,
ADD COLUMN IF NOT EXISTS "versionId" TEXT;

-- AlterTable
ALTER TABLE "AcademicCalendar" ADD COLUMN IF NOT EXISTS "importKey" TEXT,
ADD COLUMN IF NOT EXISTS "isSynthetic" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "semesterId" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "AcademicVenue" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
    "building" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lookupKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AcademicVenue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TimetableVersion" (
    "isSynthetic" BOOLEAN NOT NULL DEFAULT false,
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
    "academicSessionId" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'LECTURE',
    "version" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "idempotencyKey" TEXT NOT NULL,
    "sourceFileHash" TEXT NOT NULL,
    "baseRevision" TEXT NOT NULL DEFAULT '',
    "curriculumRevision" TEXT NOT NULL DEFAULT '',
    "createdByUserId" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimetableVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TimetableAudience" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
    "timetableEntryId" TEXT NOT NULL,
    "curriculumCourseId" TEXT NOT NULL,

    CONSTRAINT "TimetableAudience_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicVenue_institutionId_id_key" ON "AcademicVenue"("institutionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicVenue_institutionId_lookupKey_key" ON "AcademicVenue"("institutionId", "lookupKey");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TimetableVersion_institutionId_semesterId_kind_status_idx" ON "TimetableVersion"("institutionId", "semesterId", "kind", "status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableVersion_institutionId_id_key" ON "TimetableVersion"("institutionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableVersion_institutionId_idempotencyKey_key" ON "TimetableVersion"("institutionId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableVersion_institutionId_semesterId_kind_version_key" ON "TimetableVersion"("institutionId", "semesterId", "kind", "version");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TimetableAudience_institutionId_curriculumCourseId_idx" ON "TimetableAudience"("institutionId", "curriculumCourseId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableAudience_institutionId_id_key" ON "TimetableAudience"("institutionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableAudience_institutionId_timetableEntryId_curriculum_key" ON "TimetableAudience"("institutionId", "timetableEntryId", "curriculumCourseId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicCalendar_institutionId_academicSessionId_semesterId_key" ON "AcademicCalendar"("institutionId", "academicSessionId", "semesterId");

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_versionId_fkey') THEN
  ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "TimetableVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_venueId_fkey') THEN
  ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "AcademicVenue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicCalendar"'::regclass AND conname='AcademicCalendar_semesterId_fkey') THEN
  ALTER TABLE "AcademicCalendar" ADD CONSTRAINT "AcademicCalendar_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "Semester"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_academicSessionId_fkey') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "AcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_semesterId_fkey') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "Semester"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableAudience"'::regclass AND conname='TimetableAudience_timetableEntryId_fkey') THEN
  ALTER TABLE "TimetableAudience" ADD CONSTRAINT "TimetableAudience_timetableEntryId_fkey" FOREIGN KEY ("timetableEntryId") REFERENCES "TimetableEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableAudience"'::regclass AND conname='TimetableAudience_curriculumCourseId_fkey') THEN
  ALTER TABLE "TimetableAudience" ADD CONSTRAINT "TimetableAudience_curriculumCourseId_fkey" FOREIGN KEY ("curriculumCourseId") REFERENCES "CurriculumCourse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
 END IF;
END $$;

DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_versionId_tenant_fkey') THEN
  ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_versionId_tenant_fkey" FOREIGN KEY ("institutionId", "versionId") REFERENCES "TimetableVersion"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_venueId_tenant_fkey') THEN
  ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_venueId_tenant_fkey" FOREIGN KEY ("institutionId", "venueId") REFERENCES "AcademicVenue"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicCalendar"'::regclass AND conname='AcademicCalendar_semesterId_tenant_fkey') THEN
  ALTER TABLE "AcademicCalendar" ADD CONSTRAINT "AcademicCalendar_semesterId_tenant_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_academicSessionId_tenant_fkey') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_academicSessionId_tenant_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_semesterId_tenant_fkey') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_semesterId_tenant_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableAudience"'::regclass AND conname='TimetableAudience_timetableEntryId_tenant_fkey') THEN
  ALTER TABLE "TimetableAudience" ADD CONSTRAINT "TimetableAudience_timetableEntryId_tenant_fkey" FOREIGN KEY ("institutionId", "timetableEntryId") REFERENCES "TimetableEntry"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableAudience"'::regclass AND conname='TimetableAudience_curriculumCourseId_tenant_fkey') THEN
  ALTER TABLE "TimetableAudience" ADD CONSTRAINT "TimetableAudience_curriculumCourseId_tenant_fkey" FOREIGN KEY ("institutionId", "curriculumCourseId") REFERENCES "CurriculumCourse"("institutionId", "id") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicVenue"'::regclass AND conname='AcademicVenue_institution_owner_fkey') THEN
  ALTER TABLE "AcademicVenue" ADD CONSTRAINT "AcademicVenue_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace"("institutionId") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_institution_owner_fkey') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace"("institutionId") ON DELETE RESTRICT;
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableAudience"'::regclass AND conname='TimetableAudience_institution_owner_fkey') THEN
  ALTER TABLE "TimetableAudience" ADD CONSTRAINT "TimetableAudience_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace"("institutionId") ON DELETE RESTRICT;
 END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS "TimetableVersion_one_published" ON "TimetableVersion" ("institutionId", "semesterId", "kind") WHERE "status" = 'PUBLISHED';
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableVersion"'::regclass AND conname='TimetableVersion_state_check') THEN
  ALTER TABLE "TimetableVersion" ADD CONSTRAINT "TimetableVersion_state_check" CHECK ("status" IN ('DRAFT','PUBLISHED','ARCHIVED') AND "version" > 0);
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_minutes_check') THEN
  ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_minutes_check" CHECK (("startMinutes" IS NULL AND "endMinutes" IS NULL) OR ("startMinutes" >= 0 AND "endMinutes" <= 1440 AND "startMinutes" < "endMinutes"));
 END IF;
END $$;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicWorkspace"'::regclass AND conname='AcademicWorkspace_weekends_check') THEN
  ALTER TABLE "AcademicWorkspace" ADD CONSTRAINT "AcademicWorkspace_weekends_check" CHECK ("timetableWeekendDays" <@ ARRAY['SATURDAY','SUNDAY']::text[]);
 END IF;
END $$;
COMMIT;
