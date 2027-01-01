-- The staff list (StaffRecord) gets the school email lecturers sign up with, used once per school.
-- Apply before `prisma db push`, so push has nothing to add and doesn't stop at its unique constraint warning.
-- Rows already there have no email until the school uploads its list again.
-- Safe to apply twice; does nothing on a database without the table yet.
-- Undo: 20261231_staff_emails.undo.sql (deletes the saved emails).

BEGIN;

ALTER TABLE IF EXISTS "StaffRecord" ADD COLUMN IF NOT EXISTS "email" TEXT;

DO $$
BEGIN
  IF to_regclass('"StaffRecord"') IS NOT NULL THEN
    CREATE UNIQUE INDEX IF NOT EXISTS "StaffRecord_institutionId_email_key" ON "StaffRecord" ("institutionId", "email");
  END IF;
END $$;

COMMIT;
