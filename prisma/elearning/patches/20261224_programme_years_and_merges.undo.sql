-- Undoes 20261224_programme_years_and_merges.sql. Programme years already set stay as they are.
BEGIN;
ALTER TABLE IF EXISTS "Programme" DROP CONSTRAINT IF EXISTS "Programme_durationYears_range";
ALTER TABLE IF EXISTS "DepartmentMerge" DROP CONSTRAINT IF EXISTS "DepartmentMerge_institution_owner_fkey";
ALTER TABLE IF EXISTS "DepartmentMerge" DROP CONSTRAINT IF EXISTS "DepartmentMerge_into_same_school_fkey";
DROP INDEX IF EXISTS "DepartmentMerge_one_open_from";
COMMIT;
