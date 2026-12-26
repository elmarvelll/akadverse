-- The institution admin's Configuration Panel: a logo for the university, and which emails each admin gets.
-- Only adds columns, so the current release keeps working.
ALTER TABLE "Institution" ADD COLUMN "logoPath" TEXT;
ALTER TABLE "InstitutionMembership" ADD COLUMN "staffWaitingEmails" BOOLEAN NOT NULL DEFAULT true;

-- Universities that joined through /onboard start with the logo they sent.
UPDATE "Institution" AS i SET "logoPath" = r."logoPath"
FROM (SELECT DISTINCT ON ("institutionId") "institutionId", "logoPath" FROM "InstitutionRequest"
      WHERE "status" = 'APPROVED' AND "institutionId" IS NOT NULL AND "logoPath" IS NOT NULL ORDER BY "institutionId", "reviewedAt" DESC) AS r
WHERE r."institutionId" = i."id";
