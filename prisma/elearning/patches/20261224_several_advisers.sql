-- Roles plan, phase 6: several level advisers may share one programme, level and session; a lecturer still advises
-- one programme and level per session. Replaces the unique index on (programmeId, level, academicSessionId) with one
-- on (facultyUserId, academicSessionId). Apply before `prisma db push` (so push has nothing to add) and again after.
-- Safe to apply twice; does nothing on a database without the table yet.
-- Refuses, changing nothing, if a lecturer already advises two levels in one session (the old code prevented it).
-- Undo: 20261224_several_advisers.undo.sql (works while no level has two advisers).

BEGIN;

DO $$
BEGIN
  IF to_regclass('"LevelAdvisorAssignment"') IS NULL THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM "LevelAdvisorAssignment" GROUP BY "facultyUserId", "academicSessionId" HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'A lecturer advises more than one level in a session. Fix those assignments first; nothing was changed.';
  END IF;
  EXECUTE 'CREATE UNIQUE INDEX IF NOT EXISTS "LevelAdvisorAssignment_facultyUserId_academicSessionId_key" ON "LevelAdvisorAssignment" ("facultyUserId", "academicSessionId")';
  EXECUTE 'CREATE INDEX IF NOT EXISTS "LevelAdvisorAssignment_programmeId_level_academicSessionId_idx" ON "LevelAdvisorAssignment" ("programmeId", "level", "academicSessionId")';
  EXECUTE 'DROP INDEX IF EXISTS "LevelAdvisorAssignment_programmeId_level_academicSessionId_key"';
END $$;

COMMIT;
