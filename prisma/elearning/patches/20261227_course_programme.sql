-- Optional catalogue programme ownership; existing courses remain shared by programme.
BEGIN;
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "programmeId" TEXT;
CREATE INDEX IF NOT EXISTS "Course_programmeId_idx" ON "Course" ("programmeId");
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"Course"'::regclass AND conname='Course_programmeId_fkey') THEN
  ALTER TABLE "Course" ADD CONSTRAINT "Course_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "Program" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='"Course"'::regclass AND conname='Course_programme_owner_fkey') THEN
  ALTER TABLE "Course" ADD CONSTRAINT "Course_programme_owner_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE SET NULL ("programmeId") ON UPDATE CASCADE;
 END IF;
END $$;
COMMIT;
