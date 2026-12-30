-- Deploy alongside the application that no longer reads optional teaching days.
-- Actual timetable days, meetings and teaching assignments are preserved.
BEGIN;
SET LOCAL lock_timeout = '10s';
ALTER TABLE "AcademicWorkspace" DROP COLUMN IF EXISTS "timetableWeekendDays";
DROP TABLE IF EXISTS "CourseOfferingDay";
COMMIT;
