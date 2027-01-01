-- Undoes 20261231_staff_emails.sql. Deletes every email on the staff lists; the rows stay.

BEGIN;

DROP INDEX IF EXISTS "StaffRecord_institutionId_email_key";
ALTER TABLE IF EXISTS "StaffRecord" DROP COLUMN IF EXISTS "email";

COMMIT;
