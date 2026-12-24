-- Roles plan, phase 7. Apply after `prisma db push` (it adds Programme."durationYears" with default 4, the
-- Result decision columns and the DepartmentMerge table). Safe to apply twice; skips what doesn't exist yet.
--
-- 1. Programme length: existing programmes get enough years for every level already in use (students, course
--    structures, advisers, credit rules), at least 4; then the database refuses anything outside 1 to 7.
-- 2. DepartmentMerge belongs to an academic workspace, and its kept department must be in the same school.
-- Undo: 20261224_programme_years_and_merges.undo.sql (drops the checks and keys; the columns stay until a push
-- with the older schema removes them).

BEGIN;

DO $$
BEGIN
  IF to_regclass('"Programme"') IS NULL OR NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'Programme' AND column_name = 'durationYears'
  ) THEN RETURN; END IF;

  WITH used AS (
    SELECT "programId" AS "programmeId", level FROM "StudentProfile" WHERE "programId" IS NOT NULL
    UNION ALL SELECT c."programmeId", cc.level FROM "CurriculumCourse" cc JOIN "Curriculum" c ON c.id = cc."curriculumId"
    UNION ALL SELECT "programmeId", level FROM "LevelAdvisorAssignment"
    UNION ALL SELECT "programmeId", level FROM "AcademicRule"
  ), needed AS (
    SELECT "programmeId", LEAST(7, GREATEST(4, CEIL(MAX(level) / 100.0)::int)) AS years FROM used GROUP BY "programmeId"
  )
  UPDATE "Programme" p SET "durationYears" = n.years FROM needed n WHERE n."programmeId" = p.id AND p."durationYears" < n.years;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Programme_durationYears_range') THEN
    ALTER TABLE "Programme" ADD CONSTRAINT "Programme_durationYears_range" CHECK ("durationYears" BETWEEN 1 AND 7);
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('"DepartmentMerge"') IS NULL THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DepartmentMerge_institution_owner_fkey') THEN
    ALTER TABLE "DepartmentMerge" ADD CONSTRAINT "DepartmentMerge_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DepartmentMerge_into_same_school_fkey') THEN
    ALTER TABLE "DepartmentMerge" ADD CONSTRAINT "DepartmentMerge_into_same_school_fkey" FOREIGN KEY ("institutionId", "intoDepartmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE RESTRICT;
  END IF;
  -- One open merge per department, on either side, enforced by the database too.
  EXECUTE 'CREATE UNIQUE INDEX IF NOT EXISTS "DepartmentMerge_one_open_from" ON "DepartmentMerge" ("fromDepartmentId") WHERE status = ''WAITING_FOR_HOD''';
END $$;

COMMIT;
