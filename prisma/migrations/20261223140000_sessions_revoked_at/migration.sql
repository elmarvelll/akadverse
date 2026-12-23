-- Sessions that signed in at or before this time are refused on their next read.
-- Set when an account is disabled and when an admin's password is reset; never cleared.
-- Adds only: NULL for every existing account, so nothing changes for them.
ALTER TABLE "User" ADD COLUMN "sessionsRevokedAt" TIMESTAMP(3);
