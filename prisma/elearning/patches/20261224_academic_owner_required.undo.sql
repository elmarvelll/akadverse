-- Undoes 20261224_academic_owner_required.sql: "institutionId" is optional again on the 34 academic tables.
-- Only with code from before phase 2 step 4 (its schema.prisma expects the default function).

BEGIN;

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
BEGIN
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN "institutionId" DROP DEFAULT, ALTER COLUMN "institutionId" DROP NOT NULL', t);
  END LOOP;
END $$;

-- Tables added by later patches (StudentRecord, SemesterSlot, TimetableVersion and others) use the function too. It
-- stays for them; without them, it goes.
DO $$
BEGIN
  DROP FUNCTION IF EXISTS academic_owner_required();
EXCEPTION WHEN dependent_objects_still_exist THEN
  RAISE NOTICE 'academic_owner_required() is kept: tables from later patches still use it.';
END $$;

COMMIT;
