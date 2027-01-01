-- Phase 2 step 17. 20261213_academic_ownership.sql created "tenant_target_38_key" and "tenant_target_48_key",
-- both on FacultyProfile ("institutionId", "userId"), which "FacultyProfile_institutionId_userId_key" already
-- covers. Drops each one only if no constraint depends on it (a foreign key can be tied to a specific index);
-- otherwise leaves it and says so. Safe to apply twice.
-- Undo: 20261224_drop_duplicate_indexes.undo.sql

DO $$
DECLARE
  idx TEXT;
BEGIN
  IF to_regclass('"FacultyProfile_institutionId_userId_key"') IS NULL THEN
    RAISE NOTICE 'FacultyProfile_institutionId_userId_key is missing; keeping the duplicates.';
    RETURN;
  END IF;
  FOREACH idx IN ARRAY ARRAY['tenant_target_38_key', 'tenant_target_48_key'] LOOP
    CONTINUE WHEN to_regclass(format('%I', idx)) IS NULL;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conindid = to_regclass(format('%I', idx))) THEN
      RAISE NOTICE '% is used by a constraint; left in place.', idx;
    ELSE
      EXECUTE format('DROP INDEX %I', idx);
    END IF;
  END LOOP;
END $$;
