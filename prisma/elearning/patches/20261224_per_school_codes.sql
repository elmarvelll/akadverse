-- Phase 2 step 6 (todo/phase-2-academic-separation.md). Codes, names, matric numbers and staff IDs become unique
-- within a school only: drops the global unique indexes. The per-school ones (20261223_per_school_keys.sql)
-- stay. `prisma db push` drops them too; this file makes the step explicit and reviewable. Safe to apply twice.
-- Revision questions keep [scopeKey, canonicalHash] until step 14 puts the school into scopeKey.
-- Undo: 20261224_per_school_codes.undo.sql (works until two schools share a code).

BEGIN;

DROP INDEX IF EXISTS "AcademicSession_name_key";
DROP INDEX IF EXISTS "AcademicFaculty_name_key";
DROP INDEX IF EXISTS "AcademicFaculty_code_key";
DROP INDEX IF EXISTS "Department_code_key";
DROP INDEX IF EXISTS "Program_code_key";
DROP INDEX IF EXISTS "Course_code_key";
DROP INDEX IF EXISTS "StudentProfile_matricNumber_key";
DROP INDEX IF EXISTS "FacultyProfile_staffId_key";

COMMIT;
