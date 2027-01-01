-- When students sign in, for the activity on their page in the institution admin area. Only adds a table, so the
-- current release keeps working. Nothing is known about sign-ins from before it.
CREATE TABLE "SignIn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SignIn_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SignIn_userId_createdAt_idx" ON "SignIn"("userId", "createdAt");
ALTER TABLE "SignIn" ADD CONSTRAINT "SignIn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
