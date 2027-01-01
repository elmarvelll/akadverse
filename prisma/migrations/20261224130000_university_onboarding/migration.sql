-- Roles plan, phase 3: university requests, onboarding stages, module switches and one-time account links.
-- Adds only. Every school already here stays LIVE with Productivity on, so current users keep working.

CREATE TYPE "InstitutionStage" AS ENUM ('SETUP', 'STAFF_OPEN', 'LIVE');
CREATE TYPE "InstitutionRequestStatus" AS ENUM ('DRAFT', 'REQUESTED', 'REJECTED', 'APPROVED');

ALTER TABLE "Institution"
  ADD COLUMN "productivityEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "marketplaceEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "stage" "InstitutionStage" NOT NULL DEFAULT 'LIVE';

-- Marketplace isn't separated by university yet: on for Covenant only.
UPDATE "Institution" SET "marketplaceEnabled" = true WHERE "identityKey" = 'NG:covenant university';

CREATE TABLE "InstitutionRequest" (
  "id" TEXT NOT NULL,
  "status" "InstitutionRequestStatus" NOT NULL DEFAULT 'DRAFT',
  "email" TEXT NOT NULL,
  "emailVerifiedAt" TIMESTAMP(3),
  "otpHash" TEXT,
  "otpExpiresAt" TIMESTAMP(3),
  "otpAttempts" INTEGER NOT NULL DEFAULT 0,
  "otpLastSentAt" TIMESTAMP(3),
  "codesIssued" INTEGER NOT NULL DEFAULT 0,
  "fullName" TEXT NOT NULL DEFAULT '',
  "jobTitle" TEXT NOT NULL DEFAULT '',
  "phone" TEXT NOT NULL DEFAULT '',
  "staffId" TEXT NOT NULL DEFAULT '',
  "directoryKey" TEXT,
  "universityName" TEXT,
  "isPrivate" BOOLEAN NOT NULL DEFAULT false,
  "letterPath" TEXT,
  "staffIdPath" TEXT,
  "nucLicencePath" TEXT,
  "checks" JSONB,
  "decisionReason" TEXT,
  "reviewedById" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "submittedAt" TIMESTAMP(3),
  "submissions" INTEGER NOT NULL DEFAULT 0,
  "institutionId" TEXT,
  "adminUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "InstitutionRequest_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InstitutionRequest_email_key" ON "InstitutionRequest"("email");
CREATE INDEX "InstitutionRequest_status_submittedAt_idx" ON "InstitutionRequest"("status", "submittedAt");
ALTER TABLE "InstitutionRequest" ADD CONSTRAINT "InstitutionRequest_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "AccountLinkToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "purpose" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccountLinkToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AccountLinkToken_tokenHash_key" ON "AccountLinkToken"("tokenHash");
CREATE INDEX "AccountLinkToken_userId_usedAt_idx" ON "AccountLinkToken"("userId", "usedAt");
ALTER TABLE "AccountLinkToken" ADD CONSTRAINT "AccountLinkToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
