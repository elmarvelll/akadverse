-- Phase 2 step 4 (todo/phase-2-academic-separation.md). Every academic record must have its school.
-- Refuses, changing nothing, while any of the 34 academic tables still has a record with no school: run
-- `npm run elearning:ownership -- --apply` first. Then makes "institutionId" required on all of them, so the
-- 54 (institutionId, parentId) foreign keys check every row.
--
-- The column's default is a function that raises an error: Prisma treats the field as optional when creating
-- (the ownership guard fills it in from the record's parents or users), and the database refuses any row that
-- arrives without one, raw SQL included.
--
-- Apply BEFORE `prisma db push` (push needs the function, and would otherwise try to make the columns required
-- itself), and again after it; tables that don't exist yet are skipped. Safe to apply twice.
-- Undo: 20261224_academic_owner_required.undo.sql

BEGIN;

CREATE OR REPLACE FUNCTION academic_owner_required() RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Every academic record needs its school (institutionId). Nothing was saved.'
    USING ERRCODE = 'not_null_violation';
END $$;

DO $$
DECLARE
  tables TEXT[] := ARRAY[
    'AcademicSession',
    'Semester',
    'AcademicFaculty',
    'Department',
    'Program',
    'StudentProfile',
    'FacultyProfile',
    'HodProfile',
    'DapuProfile',
    'Course',
    'CourseAssignment',
    'LearningResource',
    'Syllabus',
    'CourseRegistration',
    'CourseRegistrationItem',
    'Result',
    'AcademicTimeFrame',
    'TimetableEntry',
    'Curriculum',
    'CurriculumCourse',
    'AcademicRule',
    'LevelAdvisorAssignment',
    'LevelAdvisorAssignmentChange',
    'CourseOffering',
    'CourseOfferingLecturer',
    'CourseOfferingDay',
    'StudentCourseRegistration',
    'CourseMaterial',
    'ClassroomSession',
    'ClassroomQuestion',
    'ClassroomQuestionVote',
    'ClassroomPoll',
    'ClassroomPollResponse',
    -- Added with department merges (roles plan, phase 7).
    'DepartmentMerge'
  ];
  t TEXT;
  missing BIGINT;
  problems TEXT := '';
BEGIN
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('SELECT count(*) FROM %I WHERE "institutionId" IS NULL', t) INTO missing;
    IF missing > 0 THEN problems := problems || format(' %s %s;', t, missing); END IF;
  END LOOP;
  IF problems <> '' THEN
    RAISE EXCEPTION 'Some records have no school yet:%. Run `npm run elearning:ownership -- --apply` first. Nothing was changed.', problems;
  END IF;
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN "institutionId" SET DEFAULT academic_owner_required(), ALTER COLUMN "institutionId" SET NOT NULL', t);
  END LOOP;
END $$;

COMMIT;
