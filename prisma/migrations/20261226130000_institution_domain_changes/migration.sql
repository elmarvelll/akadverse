-- Changing an email domain a university already saved waits for a super admin's approval. Only adds a table.
CREATE TYPE "DomainChangeStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

CREATE TABLE "InstitutionDomainChange" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "fromDomain" TEXT NOT NULL,
    "toDomain" TEXT NOT NULL,
    "status" "DomainChangeStatus" NOT NULL DEFAULT 'PENDING',
    "requestedById" TEXT NOT NULL,
    "decidedById" TEXT,
    "decidedAt" TIMESTAMP(3),
    "decisionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "InstitutionDomainChange_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "InstitutionDomainChange_institutionId_role_createdAt_idx" ON "InstitutionDomainChange"("institutionId", "role", "createdAt");
CREATE INDEX "InstitutionDomainChange_status_createdAt_idx" ON "InstitutionDomainChange"("status", "createdAt");
ALTER TABLE "InstitutionDomainChange" ADD CONSTRAINT "InstitutionDomainChange_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;
