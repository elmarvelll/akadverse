-- Feature enablement is independent of approval and historical backfill identity.
BEGIN;
ALTER TABLE "Institution" ADD COLUMN "elearningEnabled" BOOLEAN NOT NULL DEFAULT false;
-- Preserve the existing workspace's availability once, during migration only.
-- New institutions remain disabled, even when they are approved.
UPDATE "Institution" SET "elearningEnabled" = true
WHERE "legacyWorkspaceKey" = 'existing-academic-workspace';
COMMIT;
