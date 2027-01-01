-- Undoes 20261231_student_emails.sql. Deletes every email on the student lists; the rows stay.

BEGIN;

DROP INDEX IF EXISTS "StudentRecord_institutionId_email_key";
ALTER TABLE IF EXISTS "StudentRecord" DROP COLUMN IF EXISTS "email";

COMMIT;
