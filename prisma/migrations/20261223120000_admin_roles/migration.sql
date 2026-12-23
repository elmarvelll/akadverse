-- Phase 1 of todo/roles-and-onboarding.md. Adds only; nothing is converted or removed.
-- Existing admins are converted by `npm run admin:convert-platform-admins`.

-- New roles. No row uses them yet, so older code keeps working.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'institution_admin';

-- Disabled accounts and admin sign-in lock-out.
ALTER TABLE "User" ADD COLUMN "disabledAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "failedLoginCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "User" ADD COLUMN "failedLoginWindowStart" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "lockedUntil" TIMESTAMP(3);

-- Audit log fields.
ALTER TABLE "AdminActionLog" ADD COLUMN "actorRole" "Role";
ALTER TABLE "AdminActionLog" ADD COLUMN "institutionId" TEXT;
ALTER TABLE "AdminActionLog" ADD COLUMN "before" JSONB;
ALTER TABLE "AdminActionLog" ADD COLUMN "after" JSONB;
CREATE INDEX "AdminActionLog_institutionId_createdAt_idx" ON "AdminActionLog"("institutionId", "createdAt");
