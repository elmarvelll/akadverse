CREATE TABLE "DapuDelegation" (
 "id" TEXT PRIMARY KEY, "institutionId" TEXT NOT NULL REFERENCES "Institution"("id") ON DELETE RESTRICT,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT,
 "preset" TEXT NOT NULL DEFAULT 'VIEW_ONLY', "capabilities" TEXT[] NOT NULL DEFAULT ARRAY['VIEW']::TEXT[],
 "isActive" BOOLEAN NOT NULL DEFAULT true, "grantedByUserId" TEXT NOT NULL,
 "revokedByUserId" TEXT, "revokedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "DapuDelegation_safe_permissions" CHECK ("capabilities" <@ ARRAY['VIEW','EDIT_OPERATIONS','PUBLISH_OPERATIONS']::TEXT[] AND 'VIEW' = ANY("capabilities")),
 CONSTRAINT "DapuDelegation_preset" CHECK ("preset" IN ('VIEW_ONLY','OPERATOR'))
);
CREATE UNIQUE INDEX "DapuDelegation_institutionId_userId_key" ON "DapuDelegation"("institutionId","userId");
CREATE INDEX "DapuDelegation_userId_isActive_idx" ON "DapuDelegation"("userId","isActive");
