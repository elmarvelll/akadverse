-- Additive academic ownership rollout. Existing rows remain unowned until reviewed backfill.

BEGIN;

CREATE TABLE IF NOT EXISTS "AcademicWorkspace" (
  "institutionId" TEXT PRIMARY KEY,
  "isReady" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "AcademicSession_institutionId_idx" ON "AcademicSession" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_institutionId_id_key" ON "AcademicSession" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicSession"'::regclass AND conname='AcademicSession_institution_owner_fkey') THEN
    ALTER TABLE "AcademicSession" ADD CONSTRAINT "AcademicSession_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Semester" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Semester_institutionId_idx" ON "Semester" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Semester_institutionId_id_key" ON "Semester" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Semester"'::regclass AND conname='Semester_institution_owner_fkey') THEN
    ALTER TABLE "Semester" ADD CONSTRAINT "Semester_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "AcademicFaculty" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "AcademicFaculty_institutionId_idx" ON "AcademicFaculty" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicFaculty_institutionId_id_key" ON "AcademicFaculty" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicFaculty"'::regclass AND conname='AcademicFaculty_institution_owner_fkey') THEN
    ALTER TABLE "AcademicFaculty" ADD CONSTRAINT "AcademicFaculty_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Department" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Department_institutionId_idx" ON "Department" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Department_institutionId_id_key" ON "Department" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Department"'::regclass AND conname='Department_institution_owner_fkey') THEN
    ALTER TABLE "Department" ADD CONSTRAINT "Department_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Program" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Program_institutionId_idx" ON "Program" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Program_institutionId_id_key" ON "Program" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Program"'::regclass AND conname='Program_institution_owner_fkey') THEN
    ALTER TABLE "Program" ADD CONSTRAINT "Program_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "StudentProfile_institutionId_idx" ON "StudentProfile" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "StudentProfile_institutionId_id_key" ON "StudentProfile" ("institutionId", "id");

CREATE UNIQUE INDEX IF NOT EXISTS "StudentProfile_institutionId_userId_key" ON "StudentProfile" ("institutionId", "userId");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentProfile"'::regclass AND conname='StudentProfile_institution_owner_fkey') THEN
    ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "FacultyProfile" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "FacultyProfile_institutionId_idx" ON "FacultyProfile" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "FacultyProfile_institutionId_id_key" ON "FacultyProfile" ("institutionId", "id");

CREATE UNIQUE INDEX IF NOT EXISTS "FacultyProfile_institutionId_userId_key" ON "FacultyProfile" ("institutionId", "userId");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"FacultyProfile"'::regclass AND conname='FacultyProfile_institution_owner_fkey') THEN
    ALTER TABLE "FacultyProfile" ADD CONSTRAINT "FacultyProfile_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "HodProfile" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "HodProfile_institutionId_idx" ON "HodProfile" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "HodProfile_institutionId_id_key" ON "HodProfile" ("institutionId", "id");

CREATE UNIQUE INDEX IF NOT EXISTS "HodProfile_institutionId_userId_key" ON "HodProfile" ("institutionId", "userId");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"HodProfile"'::regclass AND conname='HodProfile_institution_owner_fkey') THEN
    ALTER TABLE "HodProfile" ADD CONSTRAINT "HodProfile_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "DapuProfile" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "DapuProfile_institutionId_idx" ON "DapuProfile" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "DapuProfile_institutionId_id_key" ON "DapuProfile" ("institutionId", "id");

CREATE UNIQUE INDEX IF NOT EXISTS "DapuProfile_institutionId_userId_key" ON "DapuProfile" ("institutionId", "userId");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"DapuProfile"'::regclass AND conname='DapuProfile_institution_owner_fkey') THEN
    ALTER TABLE "DapuProfile" ADD CONSTRAINT "DapuProfile_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Course_institutionId_idx" ON "Course" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Course_institutionId_id_key" ON "Course" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Course"'::regclass AND conname='Course_institution_owner_fkey') THEN
    ALTER TABLE "Course" ADD CONSTRAINT "Course_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseAssignment" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseAssignment_institutionId_idx" ON "CourseAssignment" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseAssignment_institutionId_id_key" ON "CourseAssignment" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseAssignment"'::regclass AND conname='CourseAssignment_institution_owner_fkey') THEN
    ALTER TABLE "CourseAssignment" ADD CONSTRAINT "CourseAssignment_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "LearningResource" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "LearningResource_institutionId_idx" ON "LearningResource" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "LearningResource_institutionId_id_key" ON "LearningResource" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LearningResource"'::regclass AND conname='LearningResource_institution_owner_fkey') THEN
    ALTER TABLE "LearningResource" ADD CONSTRAINT "LearningResource_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Syllabus" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Syllabus_institutionId_idx" ON "Syllabus" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Syllabus_institutionId_id_key" ON "Syllabus" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Syllabus"'::regclass AND conname='Syllabus_institution_owner_fkey') THEN
    ALTER TABLE "Syllabus" ADD CONSTRAINT "Syllabus_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseRegistration" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseRegistration_institutionId_idx" ON "CourseRegistration" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseRegistration_institutionId_id_key" ON "CourseRegistration" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistration"'::regclass AND conname='CourseRegistration_institution_owner_fkey') THEN
    ALTER TABLE "CourseRegistration" ADD CONSTRAINT "CourseRegistration_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseRegistrationItem" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseRegistrationItem_institutionId_idx" ON "CourseRegistrationItem" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseRegistrationItem_institutionId_id_key" ON "CourseRegistrationItem" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistrationItem"'::regclass AND conname='CourseRegistrationItem_institution_owner_fkey') THEN
    ALTER TABLE "CourseRegistrationItem" ADD CONSTRAINT "CourseRegistrationItem_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Result" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Result_institutionId_idx" ON "Result" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Result_institutionId_id_key" ON "Result" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Result"'::regclass AND conname='Result_institution_owner_fkey') THEN
    ALTER TABLE "Result" ADD CONSTRAINT "Result_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "AcademicTimeFrame_institutionId_idx" ON "AcademicTimeFrame" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicTimeFrame_institutionId_id_key" ON "AcademicTimeFrame" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicTimeFrame"'::regclass AND conname='AcademicTimeFrame_institution_owner_fkey') THEN
    ALTER TABLE "AcademicTimeFrame" ADD CONSTRAINT "AcademicTimeFrame_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "TimetableEntry" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "TimetableEntry_institutionId_idx" ON "TimetableEntry" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "TimetableEntry_institutionId_id_key" ON "TimetableEntry" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='TimetableEntry_institution_owner_fkey') THEN
    ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "Curriculum" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "Curriculum_institutionId_idx" ON "Curriculum" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "Curriculum_institutionId_id_key" ON "Curriculum" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='Curriculum_institution_owner_fkey') THEN
    ALTER TABLE "Curriculum" ADD CONSTRAINT "Curriculum_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CurriculumCourse" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CurriculumCourse_institutionId_idx" ON "CurriculumCourse" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CurriculumCourse_institutionId_id_key" ON "CurriculumCourse" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CurriculumCourse"'::regclass AND conname='CurriculumCourse_institution_owner_fkey') THEN
    ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "CurriculumCourse_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "AcademicRule" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "AcademicRule_institutionId_idx" ON "AcademicRule" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicRule_institutionId_id_key" ON "AcademicRule" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicRule"'::regclass AND conname='AcademicRule_institution_owner_fkey') THEN
    ALTER TABLE "AcademicRule" ADD CONSTRAINT "AcademicRule_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "LevelAdvisorAssignment" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "LevelAdvisorAssignment_institutionId_idx" ON "LevelAdvisorAssignment" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "LevelAdvisorAssignment_institutionId_id_key" ON "LevelAdvisorAssignment" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignment"'::regclass AND conname='LevelAdvisorAssignment_institution_owner_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignment" ADD CONSTRAINT "LevelAdvisorAssignment_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "LevelAdvisorAssignmentChange" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "LevelAdvisorAssignmentChange_institutionId_idx" ON "LevelAdvisorAssignmentChange" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "LevelAdvisorAssignmentChange_institutionId_id_key" ON "LevelAdvisorAssignmentChange" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignmentChange"'::regclass AND conname='LevelAdvisorAssignmentChange_institution_owner_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignmentChange" ADD CONSTRAINT "LevelAdvisorAssignmentChange_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseOffering" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseOffering_institutionId_idx" ON "CourseOffering" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseOffering_institutionId_id_key" ON "CourseOffering" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseOffering"'::regclass AND conname='CourseOffering_institution_owner_fkey') THEN
    ALTER TABLE "CourseOffering" ADD CONSTRAINT "CourseOffering_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseOfferingLecturer" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseOfferingLecturer_institutionId_idx" ON "CourseOfferingLecturer" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseOfferingLecturer_institutionId_id_key" ON "CourseOfferingLecturer" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseOfferingLecturer"'::regclass AND conname='CourseOfferingLecturer_institution_owner_fkey') THEN
    ALTER TABLE "CourseOfferingLecturer" ADD CONSTRAINT "CourseOfferingLecturer_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

-- Optional teaching-day preferences were removed; retain ownership on older schemas only.
DO $$ BEGIN
  IF to_regclass('"CourseOfferingDay"') IS NOT NULL THEN
    ALTER TABLE "CourseOfferingDay" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
    CREATE INDEX IF NOT EXISTS "CourseOfferingDay_institutionId_idx" ON "CourseOfferingDay" ("institutionId");
    CREATE UNIQUE INDEX IF NOT EXISTS "CourseOfferingDay_institutionId_id_key" ON "CourseOfferingDay" ("institutionId", "id");
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('"CourseOfferingDay"') AND conname='CourseOfferingDay_institution_owner_fkey') THEN
      ALTER TABLE "CourseOfferingDay" ADD CONSTRAINT "CourseOfferingDay_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
    END IF;
  END IF;
END $$;

ALTER TABLE "StudentCourseRegistration" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "StudentCourseRegistration_institutionId_idx" ON "StudentCourseRegistration" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "StudentCourseRegistration_institutionId_id_key" ON "StudentCourseRegistration" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentCourseRegistration"'::regclass AND conname='StudentCourseRegistration_institution_owner_fkey') THEN
    ALTER TABLE "StudentCourseRegistration" ADD CONSTRAINT "StudentCourseRegistration_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "CourseMaterial" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "CourseMaterial_institutionId_idx" ON "CourseMaterial" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "CourseMaterial_institutionId_id_key" ON "CourseMaterial" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseMaterial"'::regclass AND conname='CourseMaterial_institution_owner_fkey') THEN
    ALTER TABLE "CourseMaterial" ADD CONSTRAINT "CourseMaterial_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "ClassroomSession" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "ClassroomSession_institutionId_idx" ON "ClassroomSession" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "ClassroomSession_institutionId_id_key" ON "ClassroomSession" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomSession"'::regclass AND conname='ClassroomSession_institution_owner_fkey') THEN
    ALTER TABLE "ClassroomSession" ADD CONSTRAINT "ClassroomSession_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "ClassroomQuestion" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "ClassroomQuestion_institutionId_idx" ON "ClassroomQuestion" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "ClassroomQuestion_institutionId_id_key" ON "ClassroomQuestion" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomQuestion"'::regclass AND conname='ClassroomQuestion_institution_owner_fkey') THEN
    ALTER TABLE "ClassroomQuestion" ADD CONSTRAINT "ClassroomQuestion_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "ClassroomQuestionVote" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "ClassroomQuestionVote_institutionId_idx" ON "ClassroomQuestionVote" ("institutionId");


DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomQuestionVote"'::regclass AND conname='ClassroomQuestionVote_institution_owner_fkey') THEN
    ALTER TABLE "ClassroomQuestionVote" ADD CONSTRAINT "ClassroomQuestionVote_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "ClassroomPoll" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "ClassroomPoll_institutionId_idx" ON "ClassroomPoll" ("institutionId");

CREATE UNIQUE INDEX IF NOT EXISTS "ClassroomPoll_institutionId_id_key" ON "ClassroomPoll" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomPoll"'::regclass AND conname='ClassroomPoll_institution_owner_fkey') THEN
    ALTER TABLE "ClassroomPoll" ADD CONSTRAINT "ClassroomPoll_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

ALTER TABLE "ClassroomPollResponse" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;

CREATE INDEX IF NOT EXISTS "ClassroomPollResponse_institutionId_idx" ON "ClassroomPollResponse" ("institutionId");


DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomPollResponse"'::regclass AND conname='ClassroomPollResponse_institution_owner_fkey') THEN
    ALTER TABLE "ClassroomPollResponse" ADD CONSTRAINT "ClassroomPollResponse_institution_owner_fkey" FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Semester"'::regclass AND conname='academic_tenant_relation_0_fkey') THEN
    ALTER TABLE "Semester" ADD CONSTRAINT "academic_tenant_relation_0_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Department"'::regclass AND conname='academic_tenant_relation_1_fkey') THEN
    ALTER TABLE "Department" ADD CONSTRAINT "academic_tenant_relation_1_fkey" FOREIGN KEY ("institutionId", "academicFacultyId") REFERENCES "AcademicFaculty" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Program"'::regclass AND conname='academic_tenant_relation_2_fkey') THEN
    ALTER TABLE "Program" ADD CONSTRAINT "academic_tenant_relation_2_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentProfile"'::regclass AND conname='academic_tenant_relation_3_fkey') THEN
    ALTER TABLE "StudentProfile" ADD CONSTRAINT "academic_tenant_relation_3_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentProfile"'::regclass AND conname='academic_tenant_relation_4_fkey') THEN
    ALTER TABLE "StudentProfile" ADD CONSTRAINT "academic_tenant_relation_4_fkey" FOREIGN KEY ("institutionId", "programId") REFERENCES "Program" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentProfile"'::regclass AND conname='academic_tenant_relation_5_fkey') THEN
    ALTER TABLE "StudentProfile" ADD CONSTRAINT "academic_tenant_relation_5_fkey" FOREIGN KEY ("institutionId", "admissionSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"FacultyProfile"'::regclass AND conname='academic_tenant_relation_6_fkey') THEN
    ALTER TABLE "FacultyProfile" ADD CONSTRAINT "academic_tenant_relation_6_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"FacultyProfile"'::regclass AND conname='academic_tenant_relation_7_fkey') THEN
    ALTER TABLE "FacultyProfile" ADD CONSTRAINT "academic_tenant_relation_7_fkey" FOREIGN KEY ("institutionId", "levelAdvisorId") REFERENCES "LevelAdvisorAssignment" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"HodProfile"'::regclass AND conname='academic_tenant_relation_8_fkey') THEN
    ALTER TABLE "HodProfile" ADD CONSTRAINT "academic_tenant_relation_8_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Course"'::regclass AND conname='academic_tenant_relation_9_fkey') THEN
    ALTER TABLE "Course" ADD CONSTRAINT "academic_tenant_relation_9_fkey" FOREIGN KEY ("institutionId", "departmentId") REFERENCES "Department" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseAssignment"'::regclass AND conname='academic_tenant_relation_10_fkey') THEN
    ALTER TABLE "CourseAssignment" ADD CONSTRAINT "academic_tenant_relation_10_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseAssignment"'::regclass AND conname='academic_tenant_relation_11_fkey') THEN
    ALTER TABLE "CourseAssignment" ADD CONSTRAINT "academic_tenant_relation_11_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseAssignment"'::regclass AND conname='academic_tenant_relation_12_fkey') THEN
    ALTER TABLE "CourseAssignment" ADD CONSTRAINT "academic_tenant_relation_12_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LearningResource"'::regclass AND conname='academic_tenant_relation_13_fkey') THEN
    ALTER TABLE "LearningResource" ADD CONSTRAINT "academic_tenant_relation_13_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LearningResource"'::regclass AND conname='academic_tenant_relation_14_fkey') THEN
    ALTER TABLE "LearningResource" ADD CONSTRAINT "academic_tenant_relation_14_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LearningResource"'::regclass AND conname='academic_tenant_relation_15_fkey') THEN
    ALTER TABLE "LearningResource" ADD CONSTRAINT "academic_tenant_relation_15_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Syllabus"'::regclass AND conname='academic_tenant_relation_16_fkey') THEN
    ALTER TABLE "Syllabus" ADD CONSTRAINT "academic_tenant_relation_16_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Syllabus"'::regclass AND conname='academic_tenant_relation_17_fkey') THEN
    ALTER TABLE "Syllabus" ADD CONSTRAINT "academic_tenant_relation_17_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Syllabus"'::regclass AND conname='academic_tenant_relation_18_fkey') THEN
    ALTER TABLE "Syllabus" ADD CONSTRAINT "academic_tenant_relation_18_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistration"'::regclass AND conname='academic_tenant_relation_19_fkey') THEN
    ALTER TABLE "CourseRegistration" ADD CONSTRAINT "academic_tenant_relation_19_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistration"'::regclass AND conname='academic_tenant_relation_20_fkey') THEN
    ALTER TABLE "CourseRegistration" ADD CONSTRAINT "academic_tenant_relation_20_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistrationItem"'::regclass AND conname='academic_tenant_relation_21_fkey') THEN
    ALTER TABLE "CourseRegistrationItem" ADD CONSTRAINT "academic_tenant_relation_21_fkey" FOREIGN KEY ("institutionId", "courseRegistrationId") REFERENCES "CourseRegistration" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseRegistrationItem"'::regclass AND conname='academic_tenant_relation_22_fkey') THEN
    ALTER TABLE "CourseRegistrationItem" ADD CONSTRAINT "academic_tenant_relation_22_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Result"'::regclass AND conname='academic_tenant_relation_23_fkey') THEN
    ALTER TABLE "Result" ADD CONSTRAINT "academic_tenant_relation_23_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Result"'::regclass AND conname='academic_tenant_relation_24_fkey') THEN
    ALTER TABLE "Result" ADD CONSTRAINT "academic_tenant_relation_24_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Result"'::regclass AND conname='academic_tenant_relation_25_fkey') THEN
    ALTER TABLE "Result" ADD CONSTRAINT "academic_tenant_relation_25_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicTimeFrame"'::regclass AND conname='academic_tenant_relation_26_fkey') THEN
    ALTER TABLE "AcademicTimeFrame" ADD CONSTRAINT "academic_tenant_relation_26_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicTimeFrame"'::regclass AND conname='academic_tenant_relation_27_fkey') THEN
    ALTER TABLE "AcademicTimeFrame" ADD CONSTRAINT "academic_tenant_relation_27_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='academic_tenant_relation_28_fkey') THEN
    ALTER TABLE "TimetableEntry" ADD CONSTRAINT "academic_tenant_relation_28_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='academic_tenant_relation_29_fkey') THEN
    ALTER TABLE "TimetableEntry" ADD CONSTRAINT "academic_tenant_relation_29_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"TimetableEntry"'::regclass AND conname='academic_tenant_relation_30_fkey') THEN
    ALTER TABLE "TimetableEntry" ADD CONSTRAINT "academic_tenant_relation_30_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='academic_tenant_relation_31_fkey') THEN
    ALTER TABLE "Curriculum" ADD CONSTRAINT "academic_tenant_relation_31_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='academic_tenant_relation_32_fkey') THEN
    ALTER TABLE "Curriculum" ADD CONSTRAINT "academic_tenant_relation_32_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"Curriculum"'::regclass AND conname='academic_tenant_relation_33_fkey') THEN
    ALTER TABLE "Curriculum" ADD CONSTRAINT "academic_tenant_relation_33_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CurriculumCourse"'::regclass AND conname='academic_tenant_relation_34_fkey') THEN
    ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "academic_tenant_relation_34_fkey" FOREIGN KEY ("institutionId", "curriculumId") REFERENCES "Curriculum" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CurriculumCourse"'::regclass AND conname='academic_tenant_relation_35_fkey') THEN
    ALTER TABLE "CurriculumCourse" ADD CONSTRAINT "academic_tenant_relation_35_fkey" FOREIGN KEY ("institutionId", "courseId") REFERENCES "Course" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicRule"'::regclass AND conname='academic_tenant_relation_36_fkey') THEN
    ALTER TABLE "AcademicRule" ADD CONSTRAINT "academic_tenant_relation_36_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicRule"'::regclass AND conname='academic_tenant_relation_37_fkey') THEN
    ALTER TABLE "AcademicRule" ADD CONSTRAINT "academic_tenant_relation_37_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

-- "tenant_target_38_key" duplicated FacultyProfile_institutionId_userId_key; no longer created (20261224_drop_duplicate_indexes.sql).

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignment"'::regclass AND conname='academic_tenant_relation_38_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignment" ADD CONSTRAINT "academic_tenant_relation_38_fkey" FOREIGN KEY ("institutionId", "facultyUserId") REFERENCES "FacultyProfile" ("institutionId", "userId") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignment"'::regclass AND conname='academic_tenant_relation_39_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignment" ADD CONSTRAINT "academic_tenant_relation_39_fkey" FOREIGN KEY ("institutionId", "programmeId") REFERENCES "Program" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignment"'::regclass AND conname='academic_tenant_relation_40_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignment" ADD CONSTRAINT "academic_tenant_relation_40_fkey" FOREIGN KEY ("institutionId", "academicSessionId") REFERENCES "AcademicSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignment"'::regclass AND conname='academic_tenant_relation_41_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignment" ADD CONSTRAINT "academic_tenant_relation_41_fkey" FOREIGN KEY ("institutionId", "semesterId") REFERENCES "Semester" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"LevelAdvisorAssignmentChange"'::regclass AND conname='academic_tenant_relation_42_fkey') THEN
    ALTER TABLE "LevelAdvisorAssignmentChange" ADD CONSTRAINT "academic_tenant_relation_42_fkey" FOREIGN KEY ("institutionId", "assignmentId") REFERENCES "LevelAdvisorAssignment" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseOffering"'::regclass AND conname='academic_tenant_relation_43_fkey') THEN
    ALTER TABLE "CourseOffering" ADD CONSTRAINT "academic_tenant_relation_43_fkey" FOREIGN KEY ("institutionId", "curriculumCourseId") REFERENCES "CurriculumCourse" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseOfferingLecturer"'::regclass AND conname='academic_tenant_relation_44_fkey') THEN
    ALTER TABLE "CourseOfferingLecturer" ADD CONSTRAINT "academic_tenant_relation_44_fkey" FOREIGN KEY ("institutionId", "courseOfferingId") REFERENCES "CourseOffering" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF to_regclass('"CourseOfferingDay"') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('"CourseOfferingDay"') AND conname='academic_tenant_relation_45_fkey') THEN
    ALTER TABLE "CourseOfferingDay" ADD CONSTRAINT "academic_tenant_relation_45_fkey" FOREIGN KEY ("institutionId", "courseOfferingId") REFERENCES "CourseOffering" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"StudentCourseRegistration"'::regclass AND conname='academic_tenant_relation_46_fkey') THEN
    ALTER TABLE "StudentCourseRegistration" ADD CONSTRAINT "academic_tenant_relation_46_fkey" FOREIGN KEY ("institutionId", "courseOfferingId") REFERENCES "CourseOffering" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseMaterial"'::regclass AND conname='academic_tenant_relation_47_fkey') THEN
    ALTER TABLE "CourseMaterial" ADD CONSTRAINT "academic_tenant_relation_47_fkey" FOREIGN KEY ("institutionId", "courseOfferingId") REFERENCES "CourseOffering" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

-- "tenant_target_48_key" duplicated FacultyProfile_institutionId_userId_key; no longer created (20261224_drop_duplicate_indexes.sql).

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"CourseMaterial"'::regclass AND conname='academic_tenant_relation_48_fkey') THEN
    ALTER TABLE "CourseMaterial" ADD CONSTRAINT "academic_tenant_relation_48_fkey" FOREIGN KEY ("institutionId", "uploadedByFacultyUserId") REFERENCES "FacultyProfile" ("institutionId", "userId") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomSession"'::regclass AND conname='academic_tenant_relation_49_fkey') THEN
    ALTER TABLE "ClassroomSession" ADD CONSTRAINT "academic_tenant_relation_49_fkey" FOREIGN KEY ("institutionId", "courseOfferingId") REFERENCES "CourseOffering" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomQuestion"'::regclass AND conname='academic_tenant_relation_50_fkey') THEN
    ALTER TABLE "ClassroomQuestion" ADD CONSTRAINT "academic_tenant_relation_50_fkey" FOREIGN KEY ("institutionId", "sessionId") REFERENCES "ClassroomSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomQuestionVote"'::regclass AND conname='academic_tenant_relation_51_fkey') THEN
    ALTER TABLE "ClassroomQuestionVote" ADD CONSTRAINT "academic_tenant_relation_51_fkey" FOREIGN KEY ("institutionId", "questionId") REFERENCES "ClassroomQuestion" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomPoll"'::regclass AND conname='academic_tenant_relation_52_fkey') THEN
    ALTER TABLE "ClassroomPoll" ADD CONSTRAINT "academic_tenant_relation_52_fkey" FOREIGN KEY ("institutionId", "sessionId") REFERENCES "ClassroomSession" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"ClassroomPollResponse"'::regclass AND conname='academic_tenant_relation_53_fkey') THEN
    ALTER TABLE "ClassroomPollResponse" ADD CONSTRAINT "academic_tenant_relation_53_fkey" FOREIGN KEY ("institutionId", "pollId") REFERENCES "ClassroomPoll" ("institutionId", "id") ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

COMMIT;
