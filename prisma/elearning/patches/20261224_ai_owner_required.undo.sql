-- Undoes 20261224_ai_owner_required.sql: "institutionId" is optional again on the 31 AI tables.
-- Only with code from before phase 2 step 17 (its schema.prisma expects the default function).

BEGIN;

DO $$
DECLARE
  tables TEXT[] := ARRAY[
    'AiIngestTask',
    'StewartAttachment',
    'ChatConversation',
    'ChatMessage',
    'RevisionWebhookIdempotency',
    'RevisionConcept',
    'RevisionConceptAnalysisJob',
    'RevisionPracticeAttempt',
    'RevisionTeachingEvent',
    'RevisionGenerationJob',
    'RevisionQuestion',
    'RevisionQuestionEmbedding',
    'RevisionStudentCard',
    'RevisionReviewLog',
    'RevisionQuestionProvenance',
    'RevisionQuestionGovernance',
    'RevisionSession',
    'RevisionSessionItem',
    'RevisionLearningContext',
    'AiCallLog',
    'LearningMaterialVersion',
    'LearningPlan',
    'LearningPlanConcept',
    'LearningLessonRun',
    'LearningLessonAction',
    'LearningCoverage',
    'LearningMastery',
    'LearningEvaluation',
    'LearningHintEvent',
    'LearningSnapshot',
    'OrchestratorDecision'
  ];
  t TEXT;
BEGIN
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN "institutionId" DROP NOT NULL, ALTER COLUMN "institutionId" DROP DEFAULT', t);
  END LOOP;
END $$;

DROP FUNCTION IF EXISTS ai_owner_required();

COMMIT;
