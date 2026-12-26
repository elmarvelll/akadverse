-- University onboarding: the request also holds the university's logo, website and address, as the requester gave them.
-- Only adds columns, so earlier requests keep working; they're asked for these when they're fixed and sent again.
ALTER TABLE "InstitutionRequest" ADD COLUMN "website" TEXT NOT NULL DEFAULT '';
ALTER TABLE "InstitutionRequest" ADD COLUMN "countryCode" TEXT NOT NULL DEFAULT 'NG';
ALTER TABLE "InstitutionRequest" ADD COLUMN "address" TEXT NOT NULL DEFAULT '';
ALTER TABLE "InstitutionRequest" ADD COLUMN "city" TEXT NOT NULL DEFAULT '';
ALTER TABLE "InstitutionRequest" ADD COLUMN "state" TEXT NOT NULL DEFAULT '';
ALTER TABLE "InstitutionRequest" ADD COLUMN "logoPath" TEXT;
