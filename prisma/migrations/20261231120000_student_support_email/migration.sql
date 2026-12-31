-- Where students who can't sign up write to their university. Only adds a column, so the current release keeps working.
ALTER TABLE "Institution" ADD COLUMN "supportEmail" TEXT;
