-- Undo of 20261224_revision_per_school.sql: brings back the global [scopeKey, canonicalHash] unique index.
-- Fails, changing nothing, once two schools hold the same question.

BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS "RevisionQuestion_scopeKey_canonicalHash_key" ON "RevisionQuestion" ("scopeKey", "canonicalHash");

COMMIT;
