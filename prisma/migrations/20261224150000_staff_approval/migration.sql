-- Staff approval (roles plan, phase 5).
CREATE TYPE "StaffStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

ALTER TABLE "InstitutionMembership"
  ADD COLUMN "staffStatus" "StaffStatus" NOT NULL DEFAULT 'APPROVED',
  ADD COLUMN "staffDecidedAt" TIMESTAMP(3),
  ADD COLUMN "staffDecidedById" TEXT,
  ADD COLUMN "staffDecisionReason" TEXT;

CREATE INDEX "InstitutionMembership_institutionId_staffStatus_idx" ON "InstitutionMembership"("institutionId", "staffStatus");

-- Staff who signed up before approval existed were stored as students and could use student features. They wait
-- for approval now, as the lecturer or DAPU they asked to be. Nobody signs up as HOD any more: a pending HOD
-- sign-up waits as a lecturer (scripts/backfills/hod-responsibility.ts swaps their HOD profile for a lecturer one).
UPDATE "InstitutionMembership" AS m
SET "staffStatus" = 'PENDING'
FROM "User" AS u
WHERE u."id" = m."userId" AND u."role" = 'student' AND m."requestedRole" IN ('faculty', 'hod', 'dapu');

UPDATE "User" AS u
SET "role" = CASE m."requestedRole" WHEN 'dapu' THEN 'dapu'::"Role" ELSE 'faculty'::"Role" END
FROM "InstitutionMembership" AS m
WHERE u."id" = m."userId" AND m."staffStatus" = 'PENDING' AND u."role" = 'student';

UPDATE "InstitutionMembership"
SET "requestedRole" = 'faculty'
WHERE "staffStatus" = 'PENDING' AND "requestedRole" = 'hod';
