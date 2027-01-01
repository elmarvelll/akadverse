-- Phase 2 step 14 (todo/phase-2-academic-separation.md). Revision questions are never shared between schools:
-- the global [scopeKey, canonicalHash] unique index goes, and the per-school one
-- ("RevisionQuestion_institutionId_scopeKey_canonicalHash_key", from 20261223_per_school_keys.sql) stays.
-- Every revision query now runs on the school's client, so a question is only found, de-duplicated or scheduled
-- within its own school. `prisma db push` drops the index too; this file makes the step explicit. Safe to apply twice.
-- Undo: 20261224_revision_per_school.undo.sql (works until two schools hold the same question).

BEGIN;

DROP INDEX IF EXISTS "RevisionQuestion_scopeKey_canonicalHash_key";

COMMIT;
