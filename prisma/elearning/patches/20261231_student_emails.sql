-- The school email on the university's student list (StudentRecord.email), used once per school.
-- Apply before `prisma db push`, so push has nothing to add and doesn't stop at its unique constraint warning.
-- Only adds: rows already there keep an empty email until the school uploads its list again.
-- Safe to apply twice; does nothing on a database without the table yet (push creates it whole).
-- Undo: 20261231_student_emails.undo.sql (deletes the saved emails).

BEGIN;

DO $$
BEGIN
  IF to_regclass('"StudentRecord"') IS NULL THEN RETURN; END IF;
  ALTER TABLE "StudentRecord" ADD COLUMN IF NOT EXISTS "email" TEXT;
  CREATE UNIQUE INDEX IF NOT EXISTS "StudentRecord_institutionId_email_key" ON "StudentRecord" ("institutionId", "email");
END $$;

COMMIT;
