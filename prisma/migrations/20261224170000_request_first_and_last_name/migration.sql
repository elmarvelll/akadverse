-- University onboarding (roles plan): the requester's first and last name are asked for separately and become the
-- institution admin's first and last name exactly as typed. A request saved with one full name is split at its
-- first space (the same split approval used before). Not yet released anywhere, so there is little or nothing to move.
ALTER TABLE "InstitutionRequest" ADD COLUMN "firstName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "InstitutionRequest" ADD COLUMN "lastName" TEXT NOT NULL DEFAULT '';

UPDATE "InstitutionRequest"
SET "firstName" = split_part(btrim("fullName"), ' ', 1),
    "lastName" = CASE WHEN position(' ' IN btrim("fullName")) > 0 THEN btrim(substr(btrim("fullName"), position(' ' IN btrim("fullName")) + 1)) ELSE '' END
WHERE "fullName" <> '';

ALTER TABLE "InstitutionRequest" DROP COLUMN "fullName";
