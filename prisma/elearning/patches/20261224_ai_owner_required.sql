-- Phase 2 step 17 (todo/phase-2-academic-separation.md). Every AI record must have its school.
-- Refuses, changing nothing, while any of the 31 AI tables still has a record with no school: run
-- `npm run elearning:ownership -- --only=ai --apply` first. Then makes "institutionId" required on all of them.
-- RevisionAdminAlert is left optional: an alert about a job with no school has none.
--
-- As in 20261224_academic_owner_required.sql, the default is a function that raises an error: Prisma treats the
-- field as optional when creating (the scoped client fills it in), and the database refuses any row without one.
--
-- Apply BEFORE `prisma db push` (push needs the function), and again after it; tables that don't exist yet are
-- skipped. Safe to apply twice.
-- Undo: 20261224_ai_owner_required.undo.sql

BEGIN;

CREATE OR REPLACE FUNCTION ai_owner_required() RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Every AI record needs its school (institutionId). Nothing was saved.'
    USING ERRCODE = 'not_null_violation';
END $$;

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
  missing BIGINT;
  problems TEXT := '';
BEGIN
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('SELECT count(*) FROM %I WHERE "institutionId" IS NULL', t) INTO missing;
    IF missing > 0 THEN problems := problems || format(' %s %s;', t, missing); END IF;
  END LOOP;
  IF problems <> '' THEN
    RAISE EXCEPTION 'Some AI records have no school yet:%. Run `npm run elearning:ownership -- --only=ai --apply` first. Nothing was changed.', problems;
  END IF;
  FOREACH t IN ARRAY tables LOOP
    CONTINUE WHEN to_regclass(format('%I', t)) IS NULL;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN "institutionId" SET DEFAULT ai_owner_required(), ALTER COLUMN "institutionId" SET NOT NULL', t);
  END LOOP;
END $$;

COMMIT;
