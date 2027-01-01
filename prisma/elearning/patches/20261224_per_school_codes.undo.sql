-- Undoes 20261224_per_school_codes.sql: codes, names, matric numbers and staff IDs unique across all schools
-- again. Fails, changing nothing, once two schools share one. Only with code from before phase 2 step 6.

BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_name_key" ON "AcademicSession" ("name");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicFaculty_name_key" ON "AcademicFaculty" ("name");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicFaculty_code_key" ON "AcademicFaculty" ("code");
CREATE UNIQUE INDEX IF NOT EXISTS "Department_code_key" ON "Department" ("code");
CREATE UNIQUE INDEX IF NOT EXISTS "Program_code_key" ON "Program" ("code");
CREATE UNIQUE INDEX IF NOT EXISTS "Course_code_key" ON "Course" ("code");
CREATE UNIQUE INDEX IF NOT EXISTS "StudentProfile_matricNumber_key" ON "StudentProfile" ("matricNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "FacultyProfile_staffId_key" ON "FacultyProfile" ("staffId");

COMMIT;
