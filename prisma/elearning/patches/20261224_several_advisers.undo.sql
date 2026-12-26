-- Undoes 20261224_several_advisers.sql: back to one adviser per programme, level and session.
-- Refuses, changing nothing, while any level has two advisers in one session.

BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "LevelAdvisorAssignment" GROUP BY "programmeId", "level", "academicSessionId" HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'A level has more than one adviser in a session. Remove the extra advisers first; nothing was changed.';
  END IF;
  EXECUTE 'CREATE UNIQUE INDEX IF NOT EXISTS "LevelAdvisorAssignment_programmeId_level_academicSessionId_key" ON "LevelAdvisorAssignment" ("programmeId", "level", "academicSessionId")';
  EXECUTE 'DROP INDEX IF EXISTS "LevelAdvisorAssignment_programmeId_level_academicSessionId_idx"';
  EXECUTE 'DROP INDEX IF EXISTS "LevelAdvisorAssignment_facultyUserId_academicSessionId_key"';
END $$;

COMMIT;
