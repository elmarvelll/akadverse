-- Existing notifications are retained; institution-bound inboxes only read
-- explicitly scoped rows. No backfill guesses a historical user's institution.
ALTER TABLE "Notification" ADD COLUMN "institutionId" TEXT;
CREATE INDEX "Notification_institution_inbox_idx"
ON "Notification" ("userId", "scope", "institutionId", "createdAt", "id");
