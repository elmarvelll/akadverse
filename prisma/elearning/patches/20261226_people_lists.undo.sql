-- Undoes 20261226_people_lists.sql. The tables and their rows stay.
BEGIN;
ALTER TABLE IF EXISTS "StudentRecord" DROP CONSTRAINT IF EXISTS "StudentRecord_institution_owner_fkey";
ALTER TABLE IF EXISTS "StudentRecord" DROP CONSTRAINT IF EXISTS "StudentRecord_programme_same_school_fkey";
ALTER TABLE IF EXISTS "StudentRecord" DROP CONSTRAINT IF EXISTS "StudentRecord_has_number";
ALTER TABLE IF EXISTS "StaffRecord" DROP CONSTRAINT IF EXISTS "StaffRecord_institution_owner_fkey";
ALTER TABLE IF EXISTS "StaffRecord" DROP CONSTRAINT IF EXISTS "StaffRecord_department_same_school_fkey";
COMMIT;
