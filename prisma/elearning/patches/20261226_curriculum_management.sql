-- Extend existing curricula without deleting/recreating academic data.
-- Run after academic ownership patches. No curriculum is assigned or registered here.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
ALTER TABLE "Curriculum" ALTER COLUMN "programmeId" DROP NOT NULL;
ALTER TABLE "Curriculum" ALTER COLUMN "academicSessionId" DROP NOT NULL;
ALTER TABLE "Curriculum" ALTER COLUMN "semesterId" DROP NOT NULL;
ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "source" TEXT;
ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "versionGroup" TEXT;
ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "previousVersionId" TEXT;
UPDATE "Curriculum" SET "versionGroup" = 'legacy-' || md5("institutionId" || ':' || COALESCE("programmeId", "id") || ':' || COALESCE("academicSessionId", '') || ':' || COALESCE("semesterId", '')) WHERE "versionGroup" IS NULL;
ALTER TABLE "Curriculum" ALTER COLUMN "versionGroup" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "Curriculum_version_group_key" ON "Curriculum" ("institutionId", "versionGroup", "version");

CREATE TABLE IF NOT EXISTS "SemesterSlot" (
  "id" TEXT PRIMARY KEY,
  "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
  "name" TEXT NOT NULL,
  "sequence" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "SemesterSlot" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
CREATE UNIQUE INDEX IF NOT EXISTS "SemesterSlot_institutionId_id_key" ON "SemesterSlot" ("institutionId", "id");
CREATE UNIQUE INDEX IF NOT EXISTS "SemesterSlot_institutionId_name_key" ON "SemesterSlot" ("institutionId", "name");
CREATE INDEX IF NOT EXISTS "SemesterSlot_institutionId_sequence_idx" ON "SemesterSlot" ("institutionId", "sequence");
INSERT INTO "SemesterSlot" ("id", "institutionId", "name", "sequence")
 SELECT 'slot-' || md5("institutionId" || ':' || "name"), "institutionId", "name", MIN("sequence")
 FROM "Semester" GROUP BY "institutionId", "name" ON CONFLICT DO NOTHING;
INSERT INTO "SemesterSlot" ("id", "institutionId", "name", "sequence")
 SELECT 'slot-' || md5(w."institutionId" || ':' || s.name), w."institutionId", s.name, s.position::integer
 FROM "AcademicWorkspace" w CROSS JOIN LATERAL unnest(w."semesterNames") WITH ORDINALITY AS s(name, position)
 ON CONFLICT DO NOTHING;
ALTER TABLE "CurriculumCourse" ADD COLUMN IF NOT EXISTS "programmeId" TEXT;
ALTER TABLE "CurriculumCourse" ADD COLUMN IF NOT EXISTS "semesterSlotId" TEXT;
ALTER TABLE "CurriculumCourse" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
UPDATE "CurriculumCourse" cc SET "programmeId" = c."programmeId", "semesterSlotId" = s."id"
 FROM "Curriculum" c JOIN "Semester" sem ON sem."id" = c."semesterId" AND sem."institutionId" = c."institutionId"
 JOIN "SemesterSlot" s ON s."institutionId" = sem."institutionId" AND s."name" = sem."name"
 WHERE cc."curriculumId" = c."id" AND cc."institutionId" = c."institutionId" AND cc."programmeId" IS NULL;
-- Legacy writes can still omit programme/slot; the trigger below fills them from the old context.
DROP INDEX IF EXISTS "CurriculumCourse_curriculumId_courseId_key";
CREATE UNIQUE INDEX IF NOT EXISTS "CurriculumCourse_allocation_key" ON "CurriculumCourse" ("institutionId", "curriculumId", "courseId", "programmeId", "level", "semesterSlotId");
CREATE INDEX IF NOT EXISTS "CurriculumCourse_filter_idx" ON "CurriculumCourse" ("institutionId", "curriculumId", "programmeId", "level", "semesterSlotId");
ALTER TABLE "CurriculumCourse" DROP CONSTRAINT IF EXISTS "CurriculumCourse_curriculumId_fkey";
ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "CurriculumCourse_curriculumId_fkey" FOREIGN KEY ("curriculumId") REFERENCES "Curriculum"("id") ON DELETE RESTRICT;
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='Curriculum_previous_version_owner_fkey') THEN
  ALTER TABLE "Curriculum" ADD CONSTRAINT "Curriculum_previous_version_owner_fkey" FOREIGN KEY ("institutionId", "previousVersionId") REFERENCES "Curriculum" ("institutionId", "id") ON DELETE RESTRICT;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"SemesterSlot"'::regclass AND conname='SemesterSlot_institution_owner_fkey') THEN
  ALTER TABLE "SemesterSlot" ADD CONSTRAINT "SemesterSlot_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"CurriculumCourse"'::regclass AND conname='CurriculumCourse_programme_owner_fkey') THEN
  ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "CurriculumCourse_programme_owner_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE RESTRICT;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"CurriculumCourse"'::regclass AND conname='CurriculumCourse_slot_owner_fkey') THEN
  ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "CurriculumCourse_slot_owner_fkey" FOREIGN KEY ("institutionId", "semesterSlotId") REFERENCES "SemesterSlot" ("institutionId", "id") ON DELETE RESTRICT;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='Curriculum_context_check') THEN
  ALTER TABLE "Curriculum" ADD CONSTRAINT "Curriculum_context_check" CHECK (("programmeId" IS NULL AND "academicSessionId" IS NULL AND "semesterId" IS NULL) OR ("programmeId" IS NOT NULL AND "academicSessionId" IS NOT NULL AND "semesterId" IS NOT NULL));
 END IF;
END $$;

CREATE OR REPLACE FUNCTION curriculum_allocation_context() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE c "Curriculum"%ROWTYPE; semester_name TEXT; semester_sequence INTEGER;
BEGIN
 SELECT * INTO STRICT c FROM "Curriculum" WHERE "id" = NEW."curriculumId" AND "institutionId" = NEW."institutionId";
 IF c."programmeId" IS NOT NULL THEN
  NEW."programmeId" := c."programmeId";
  SELECT "name", "sequence" INTO semester_name, semester_sequence FROM "Semester" WHERE "id" = c."semesterId" AND "institutionId" = c."institutionId";
  INSERT INTO "SemesterSlot" ("id", "institutionId", "name", "sequence") VALUES ('slot-' || md5(c."institutionId" || ':' || semester_name), c."institutionId", semester_name, semester_sequence) ON CONFLICT DO NOTHING;
  SELECT "id" INTO NEW."semesterSlotId" FROM "SemesterSlot" WHERE "institutionId" = c."institutionId" AND "name" = semester_name;
 END IF;
 IF NEW."programmeId" IS NULL OR NEW."semesterSlotId" IS NULL THEN
  RAISE EXCEPTION 'A curriculum allocation requires a programme and semester slot' USING ERRCODE = '23514';
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS curriculum_allocation_context_trigger ON "CurriculumCourse";
CREATE TRIGGER curriculum_allocation_context_trigger BEFORE INSERT OR UPDATE ON "CurriculumCourse" FOR EACH ROW EXECUTE FUNCTION curriculum_allocation_context();
ALTER TABLE "SemesterSlot" ENABLE ROW LEVEL SECURITY;
COMMIT;

-- Rollback is intentionally a separate reviewed data migration: removing these fields after use
-- would lose blueprint/version/allocation data. Do not run db push/reset on an existing database.
