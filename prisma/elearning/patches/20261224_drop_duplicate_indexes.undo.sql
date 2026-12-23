-- Undoes 20261224_drop_duplicate_indexes.sql.
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_target_38_key" ON "FacultyProfile" ("institutionId", "userId");
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_target_48_key" ON "FacultyProfile" ("institutionId", "userId");
