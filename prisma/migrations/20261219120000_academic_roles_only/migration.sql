-- Administrator access is exclusively User.isAdmin. The agreed replacement
-- academic role for existing super_admin accounts is student.
-- This migration never grants or revokes isAdmin.
BEGIN;

LOCK TABLE "User", "PendingSignup", "InstitutionMembership", "InstitutionRoleDomain" IN ACCESS EXCLUSIVE MODE;

UPDATE "User" SET "role" = 'student' WHERE "role"::text = 'super_admin';
UPDATE "PendingSignup" SET "role" = 'student' WHERE "role"::text = 'super_admin';
UPDATE "InstitutionMembership" SET "requestedRole" = 'student' WHERE "requestedRole"::text = 'super_admin';

-- Do not guess replacements for other retired roles or institution domain
-- policies. Abort atomically until those records have been reviewed.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "User" WHERE "role"::text NOT IN ('student', 'faculty', 'hod', 'dapu'))
    OR EXISTS (SELECT 1 FROM "PendingSignup" WHERE "role"::text NOT IN ('student', 'faculty', 'hod', 'dapu'))
    OR EXISTS (SELECT 1 FROM "InstitutionMembership" WHERE "requestedRole"::text NOT IN ('student', 'faculty', 'hod', 'dapu'))
    OR EXISTS (SELECT 1 FROM "InstitutionRoleDomain" WHERE "role"::text NOT IN ('student', 'faculty', 'hod', 'dapu')) THEN
    RAISE EXCEPTION 'Review unsupported academic roles in User, PendingSignup, InstitutionMembership or InstitutionRoleDomain before applying academic_roles_only';
  END IF;
END $$;

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "PendingSignup" ALTER COLUMN "role" DROP DEFAULT;
ALTER TYPE "Role" RENAME TO "Role_retired";
CREATE TYPE "Role" AS ENUM ('student', 'faculty', 'hod', 'dapu');
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role" USING ("role"::text::"Role");
ALTER TABLE "PendingSignup" ALTER COLUMN "role" TYPE "Role" USING ("role"::text::"Role");
ALTER TABLE "InstitutionMembership" ALTER COLUMN "requestedRole" TYPE "Role" USING ("requestedRole"::text::"Role");
ALTER TABLE "InstitutionRoleDomain" ALTER COLUMN "role" TYPE "Role" USING ("role"::text::"Role");
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'student';
ALTER TABLE "PendingSignup" ALTER COLUMN "role" SET DEFAULT 'student';
DROP TYPE "Role_retired";

COMMIT;
