-- Phase 2 step 17 (todo/phase-2-academic-separation.md). Every Buddy listing must have its school.
-- Refuses, changing nothing, while any listing has none: run `npm run elearning:ownership -- --only=buddy --apply`
-- first (it gives each listing its creator's school).
DO $$
DECLARE missing BIGINT;
BEGIN
  SELECT count(*) INTO missing FROM "BuddyListing" WHERE "institutionId" IS NULL;
  IF missing > 0 THEN
    RAISE EXCEPTION '% Buddy listing(s) have no school yet. Run `npm run elearning:ownership -- --only=buddy --apply` first. Nothing was changed.', missing;
  END IF;
END $$;

ALTER TABLE "BuddyListing" ALTER COLUMN "institutionId" SET NOT NULL;
