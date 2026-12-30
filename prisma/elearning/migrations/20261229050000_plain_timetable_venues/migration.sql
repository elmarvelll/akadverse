-- Deploy with the application that no longer reads AcademicVenue/venueId.
-- Existing timetable display text is preserved. No timetable meeting is deleted.
BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
 IF to_regclass('"AcademicVenue"') IS NOT NULL AND EXISTS (
   SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='TimetableEntry' AND column_name='venueId'
 ) THEN
   EXECUTE 'UPDATE "TimetableEntry" e SET venue = v.name FROM "AcademicVenue" v WHERE e."venueId" = v.id AND e."institutionId" = v."institutionId" AND btrim(e.venue) = ''''';
 END IF;
END $$;
ALTER TABLE "TimetableEntry" DROP COLUMN IF EXISTS "venueId";
DROP TABLE IF EXISTS "AcademicVenue";
COMMIT;
