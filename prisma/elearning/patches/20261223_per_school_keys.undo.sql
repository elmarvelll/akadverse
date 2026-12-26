-- Undoes 20261223_per_school_keys.sql. Only before step 2 fills in any AI institutionId,
-- or when losing those values is acceptable: dropping the column deletes them.
-- Afterwards, run `prisma db push` only with the schema from before the patch.

BEGIN;

DROP INDEX IF EXISTS "AcademicSession_one_current_per_institution";
DROP INDEX IF EXISTS "Semester_one_current_per_institution";
DROP INDEX IF EXISTS "AcademicSession_institutionId_name_key";
DROP INDEX IF EXISTS "AcademicFaculty_institutionId_name_key";
DROP INDEX IF EXISTS "AcademicFaculty_institutionId_code_key";
DROP INDEX IF EXISTS "Department_institutionId_code_key";
DROP INDEX IF EXISTS "Program_institutionId_code_key";
DROP INDEX IF EXISTS "Course_institutionId_code_key";
DROP INDEX IF EXISTS "StudentProfile_institutionId_matricNumber_key";
DROP INDEX IF EXISTS "FacultyProfile_institutionId_staffId_key";
DROP INDEX IF EXISTS "RevisionQuestion_institutionId_scopeKey_canonicalHash_key";
ALTER TABLE "AiIngestTask" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "StewartAttachment" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "ChatConversation" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "ChatMessage" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionWebhookIdempotency" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionConcept" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionConceptAnalysisJob" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionPracticeAttempt" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionTeachingEvent" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionGenerationJob" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionQuestion" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionQuestionEmbedding" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionStudentCard" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionReviewLog" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionQuestionProvenance" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionAdminAlert" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionQuestionGovernance" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionSession" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionSessionItem" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "RevisionLearningContext" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "AiCallLog" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningMaterialVersion" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningPlan" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningPlanConcept" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningLessonRun" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningLessonAction" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningCoverage" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningMastery" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningEvaluation" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningHintEvent" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "LearningSnapshot" DROP COLUMN IF EXISTS "institutionId";
ALTER TABLE "OrchestratorDecision" DROP COLUMN IF EXISTS "institutionId";

COMMIT;
