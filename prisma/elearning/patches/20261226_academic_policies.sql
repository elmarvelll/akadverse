-- Additive institution-wide policy configuration. Does not alter or enforce existing AcademicRule records.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE IF NOT EXISTS "AcademicPolicy" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
  "minimumCreditUnits" INTEGER NOT NULL,
  "maximumCreditUnits" INTEGER NOT NULL,
  "minimumAttendancePercentage" DECIMAL(5,2) NOT NULL,
  "updatedByUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicPolicy_institutionId_key" ON "AcademicPolicy" ("institutionId");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicPolicy_institutionId_id_key" ON "AcademicPolicy" ("institutionId", "id");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicPolicy"'::regclass AND conname='AcademicPolicy_institution_owner_fkey') THEN
    ALTER TABLE "AcademicPolicy" ADD CONSTRAINT "AcademicPolicy_institution_owner_fkey"
      FOREIGN KEY ("institutionId") REFERENCES "AcademicWorkspace" ("institutionId") ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicPolicy"'::regclass AND conname='AcademicPolicy_credit_range_check') THEN
    ALTER TABLE "AcademicPolicy" ADD CONSTRAINT "AcademicPolicy_credit_range_check"
      CHECK ("minimumCreditUnits" >= 0 AND "maximumCreditUnits" >= 1 AND "minimumCreditUnits" <= "maximumCreditUnits");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='"AcademicPolicy"'::regclass AND conname='AcademicPolicy_attendance_range_check') THEN
    ALTER TABLE "AcademicPolicy" ADD CONSTRAINT "AcademicPolicy_attendance_range_check"
      CHECK ("minimumAttendancePercentage" >= 0 AND "minimumAttendancePercentage" <= 100);
  END IF;
END $$;

-- Access is through the authorized server client, not direct browser database access.
ALTER TABLE "AcademicPolicy" ENABLE ROW LEVEL SECURITY;
COMMIT;
