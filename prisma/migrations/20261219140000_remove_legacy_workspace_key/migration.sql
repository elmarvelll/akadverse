-- Runtime access uses elearningEnabled; reviewed maintenance uses explicit institution IDs.
-- Preserve all institutions, feature flags, memberships, and academic data.
BEGIN;
ALTER TABLE "Institution" DROP COLUMN "legacyWorkspaceKey";
COMMIT;
