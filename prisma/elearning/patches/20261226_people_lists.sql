-- The university's student and staff lists (StudentRecord, StaffRecord). Apply after `prisma db push`, which creates the
-- tables. Safe to apply twice; skips it while they don't exist. A record belongs to an academic workspace, its programme
-- or department must be in the same school, and a student must have a registration or matric number.
-- Undo: 20261226_people_lists.undo.sql (drops these checks; the tables stay).

BEGIN;

DO $$
BEGIN
  IF to_regclass('"StudentRecord"') IS NULL OR to_regclass('"StaffRecord"') IS NULL THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'StudentRecord_institution_owner_fkey') THEN
    ALTER TABLE "StudentRecord" ADD CONSTRAINT "StudentRecord_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'StudentRecord_programme_same_school_fkey') THEN
    ALTER TABLE "StudentRecord" ADD CONSTRAINT "StudentRecord_programme_same_school_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'StudentRecord_has_number') THEN
    ALTER TABLE "StudentRecord" ADD CONSTRAINT "StudentRecord_has_number" CHECK ("regNumber" IS NOT NULL OR "matricNumber" IS NOT NULL);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'StaffRecord_institution_owner_fkey') THEN
    ALTER TABLE "StaffRecord" ADD CONSTRAINT "StaffRecord_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'StaffRecord_department_same_school_fkey') THEN
    ALTER TABLE "StaffRecord" ADD CONSTRAINT "StaffRecord_department_same_school_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE RESTRICT;
  END IF;
END $$;

COMMIT;
