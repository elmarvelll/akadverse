-- Phase 2 step 1 (todo/phase-2-academic-separation.md). Adds only; nothing is filled in,
-- converted or removed, so the current release keeps working.
-- On a database that already has the tables (staging, production, an existing local one), apply this
-- BEFORE `prisma db push`: push otherwise stops at its "unique constraint will be added" warning. On a
-- new database apply it after push. Local and test setup handle both. Safe to apply twice.
-- Undo: 20261223_per_school_keys.undo.sql

BEGIN;

-- AI records get the school of the academic record they belong to (filled in by
-- `npm run elearning:ownership`; required in step 17, except alerts).

ALTER TABLE "AiIngestTask" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "AiIngestTask_institutionId_idx" ON "AiIngestTask" ("institutionId");
ALTER TABLE "StewartAttachment" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "StewartAttachment_institutionId_idx" ON "StewartAttachment" ("institutionId");
ALTER TABLE "ChatConversation" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "ChatConversation_institutionId_idx" ON "ChatConversation" ("institutionId");
ALTER TABLE "ChatMessage" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "ChatMessage_institutionId_idx" ON "ChatMessage" ("institutionId");
ALTER TABLE "RevisionWebhookIdempotency" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionWebhookIdempotency_institutionId_idx" ON "RevisionWebhookIdempotency" ("institutionId");
ALTER TABLE "RevisionConcept" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionConcept_institutionId_idx" ON "RevisionConcept" ("institutionId");
ALTER TABLE "RevisionConceptAnalysisJob" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionConceptAnalysisJob_institutionId_idx" ON "RevisionConceptAnalysisJob" ("institutionId");
ALTER TABLE "RevisionPracticeAttempt" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionPracticeAttempt_institutionId_idx" ON "RevisionPracticeAttempt" ("institutionId");
ALTER TABLE "RevisionTeachingEvent" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionTeachingEvent_institutionId_idx" ON "RevisionTeachingEvent" ("institutionId");
ALTER TABLE "RevisionGenerationJob" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionGenerationJob_institutionId_idx" ON "RevisionGenerationJob" ("institutionId");
ALTER TABLE "RevisionQuestion" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionQuestion_institutionId_idx" ON "RevisionQuestion" ("institutionId");
ALTER TABLE "RevisionQuestionEmbedding" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionQuestionEmbedding_institutionId_idx" ON "RevisionQuestionEmbedding" ("institutionId");
ALTER TABLE "RevisionStudentCard" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionStudentCard_institutionId_idx" ON "RevisionStudentCard" ("institutionId");
ALTER TABLE "RevisionReviewLog" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionReviewLog_institutionId_idx" ON "RevisionReviewLog" ("institutionId");
ALTER TABLE "RevisionQuestionProvenance" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionQuestionProvenance_institutionId_idx" ON "RevisionQuestionProvenance" ("institutionId");
ALTER TABLE "RevisionAdminAlert" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionAdminAlert_institutionId_idx" ON "RevisionAdminAlert" ("institutionId");
ALTER TABLE "RevisionQuestionGovernance" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionQuestionGovernance_institutionId_idx" ON "RevisionQuestionGovernance" ("institutionId");
ALTER TABLE "RevisionSession" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionSession_institutionId_idx" ON "RevisionSession" ("institutionId");
ALTER TABLE "RevisionSessionItem" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionSessionItem_institutionId_idx" ON "RevisionSessionItem" ("institutionId");
ALTER TABLE "RevisionLearningContext" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "RevisionLearningContext_institutionId_idx" ON "RevisionLearningContext" ("institutionId");
ALTER TABLE "AiCallLog" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "AiCallLog_institutionId_idx" ON "AiCallLog" ("institutionId");
ALTER TABLE "LearningMaterialVersion" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningMaterialVersion_institutionId_idx" ON "LearningMaterialVersion" ("institutionId");
ALTER TABLE "LearningPlan" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningPlan_institutionId_idx" ON "LearningPlan" ("institutionId");
ALTER TABLE "LearningPlanConcept" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningPlanConcept_institutionId_idx" ON "LearningPlanConcept" ("institutionId");
ALTER TABLE "LearningLessonRun" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningLessonRun_institutionId_idx" ON "LearningLessonRun" ("institutionId");
ALTER TABLE "LearningLessonAction" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningLessonAction_institutionId_idx" ON "LearningLessonAction" ("institutionId");
ALTER TABLE "LearningCoverage" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningCoverage_institutionId_idx" ON "LearningCoverage" ("institutionId");
ALTER TABLE "LearningMastery" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningMastery_institutionId_idx" ON "LearningMastery" ("institutionId");
ALTER TABLE "LearningEvaluation" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningEvaluation_institutionId_idx" ON "LearningEvaluation" ("institutionId");
ALTER TABLE "LearningHintEvent" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningHintEvent_institutionId_idx" ON "LearningHintEvent" ("institutionId");
ALTER TABLE "LearningSnapshot" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "LearningSnapshot_institutionId_idx" ON "LearningSnapshot" ("institutionId");
ALTER TABLE "OrchestratorDecision" ADD COLUMN IF NOT EXISTS "institutionId" TEXT;
CREATE INDEX IF NOT EXISTS "OrchestratorDecision_institutionId_idx" ON "OrchestratorDecision" ("institutionId");

-- Codes, names, matric numbers and staff IDs unique per school. The global uniques stay
-- until step 6; rows with no school yet don't count against these.

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_institutionId_name_key" ON "AcademicSession" ("institutionId", "name");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicFaculty_institutionId_name_key" ON "AcademicFaculty" ("institutionId", "name");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicFaculty_institutionId_code_key" ON "AcademicFaculty" ("institutionId", "code");
CREATE UNIQUE INDEX IF NOT EXISTS "Department_institutionId_code_key" ON "Department" ("institutionId", "code");
CREATE UNIQUE INDEX IF NOT EXISTS "Program_institutionId_code_key" ON "Program" ("institutionId", "code");
CREATE UNIQUE INDEX IF NOT EXISTS "Course_institutionId_code_key" ON "Course" ("institutionId", "code");
CREATE UNIQUE INDEX IF NOT EXISTS "StudentProfile_institutionId_matricNumber_key" ON "StudentProfile" ("institutionId", "matricNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "FacultyProfile_institutionId_staffId_key" ON "FacultyProfile" ("institutionId", "staffId");
CREATE UNIQUE INDEX IF NOT EXISTS "RevisionQuestion_institutionId_scopeKey_canonicalHash_key" ON "RevisionQuestion" ("institutionId", "scopeKey", "canonicalHash");

-- At most one current session and one current semester per school. The app still clears
-- every school's flag when one is set; this only stops two in the same school.
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_one_current_per_institution" ON "AcademicSession" ("institutionId") WHERE "isCurrent";
CREATE UNIQUE INDEX IF NOT EXISTS "Semester_one_current_per_institution" ON "Semester" ("institutionId") WHERE "isCurrent";

COMMIT;
