-- Refuse to discard saved configuration. Export/remove it explicitly before rolling back this table.
BEGIN;
DO $$ BEGIN
  IF to_regclass('public."AcademicPolicy"') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM "AcademicPolicy") THEN
      RAISE EXCEPTION 'AcademicPolicy contains saved configuration; export it before rollback.';
    END IF;
    DROP TABLE "AcademicPolicy";
  END IF;
END $$;
COMMIT;
