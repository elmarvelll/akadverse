-- What each institution admin has cleared from their notifications. Only adds a column and a table.
ALTER TABLE "InstitutionMembership" ADD COLUMN "notificationsClearedAt" TIMESTAMP(3);

CREATE TABLE "ClearedNotification" (
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "clearedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ClearedNotification_pkey" PRIMARY KEY ("userId", "itemId")
);
ALTER TABLE "ClearedNotification" ADD CONSTRAINT "ClearedNotification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
