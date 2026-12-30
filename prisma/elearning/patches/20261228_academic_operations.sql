-- Requires 20261228_academic_administration.sql. Additive; preserve all existing records.
BEGIN;
ALTER TYPE "TimeFrameType" ADD VALUE IF NOT EXISTS 'COURSE_REGISTRATION_APPROVAL';
COMMIT;
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
ALTER TABLE "Semester" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='Semester_completed_inactive_check') THEN
  ALTER TABLE "Semester" ADD CONSTRAINT "Semester_completed_inactive_check" CHECK ("completedAt" IS NULL OR (NOT "isCurrent" AND NOT "isActive"));
 END IF;
END $$;
ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT '';
ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS state TEXT NOT NULL DEFAULT 'SCHEDULED';
ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'ALL';
ALTER TABLE "AcademicTimeFrame" ADD COLUMN IF NOT EXISTS "notificationPhase" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TimetableEntry" ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'LECTURE';
ALTER TABLE "TimetableEntry" ADD COLUMN IF NOT EXISTS "examinationDate" TIMESTAMP(3);
CREATE TABLE IF NOT EXISTS "AcademicCalendar" (
 id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),"academicSessionId" TEXT NOT NULL,
 title TEXT NOT NULL,events JSONB NOT NULL DEFAULT '[]',"documentPath" TEXT,"documentName" TEXT,
 version INTEGER NOT NULL DEFAULT 1,status TEXT NOT NULL DEFAULT 'DRAFT',"createdByUserId" TEXT NOT NULL,"publishedAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
 UNIQUE("institutionId",id),UNIQUE("institutionId","academicSessionId"),
 FOREIGN KEY("institutionId","academicSessionId") REFERENCES "AcademicSession"("institutionId",id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS "AcademicAnnouncement" (
 id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),"academicSessionId" TEXT NOT NULL,"semesterId" TEXT,
 title TEXT NOT NULL,body TEXT NOT NULL,audience TEXT NOT NULL DEFAULT 'ALL',status TEXT NOT NULL DEFAULT 'DRAFT',"publishedAt" TIMESTAMP(3),"expiresAt" TIMESTAMP(3),"createdByUserId" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
 UNIQUE("institutionId",id), FOREIGN KEY("institutionId","academicSessionId") REFERENCES "AcademicSession"("institutionId",id) ON DELETE RESTRICT,
 FOREIGN KEY("institutionId","semesterId") REFERENCES "Semester"("institutionId",id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS "AcademicAnnouncement_period_idx" ON "AcademicAnnouncement"("institutionId","academicSessionId","semesterId",status);
CREATE TABLE IF NOT EXISTS "AcademicOperationChange" (
 id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),"academicSessionId" TEXT NOT NULL,"semesterId" TEXT,
 "entityKey" TEXT NOT NULL,kind TEXT NOT NULL,action TEXT NOT NULL,reason TEXT NOT NULL,"actorUserId" TEXT NOT NULL,
 before JSONB,after JSONB,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE("institutionId",id),FOREIGN KEY("institutionId","academicSessionId") REFERENCES "AcademicSession"("institutionId",id) ON DELETE RESTRICT,
 FOREIGN KEY("institutionId","semesterId") REFERENCES "Semester"("institutionId",id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS "AcademicOperationChange_history_idx" ON "AcademicOperationChange"("institutionId","academicSessionId",kind,"createdAt");
CREATE OR REPLACE FUNCTION academic_preparation_period() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE s "AcademicSession"; sem "Semester"; semid TEXT; event JSONB; previous JSONB; BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(NEW."institutionId" || ':academic-period'));
 SELECT * INTO s FROM "AcademicSession" WHERE id=NEW."academicSessionId" AND "institutionId"=NEW."institutionId";
 IF NOT FOUND OR s."completedAt" IS NOT NULL OR NOT s."isActive" THEN RAISE EXCEPTION 'Academic session is unavailable or completed'; END IF;
 semid:=to_jsonb(NEW)->>'semesterId';
 IF semid IS NOT NULL THEN
  SELECT * INTO sem FROM "Semester" WHERE id=semid AND "institutionId"=NEW."institutionId" AND "academicSessionId"=s.id;
  IF NOT FOUND OR sem."completedAt" IS NOT NULL THEN RAISE EXCEPTION 'Academic semester is unavailable or completed'; END IF;
 END IF;
 IF TG_OP='UPDATE' AND (NEW."institutionId"<>OLD."institutionId" OR NEW."academicSessionId"<>OLD."academicSessionId" OR (to_jsonb(NEW)->>'semesterId') IS DISTINCT FROM (to_jsonb(OLD)->>'semesterId')) THEN RAISE EXCEPTION 'Historical period identity is immutable'; END IF;
 IF TG_TABLE_NAME='AcademicCalendar' THEN
  IF jsonb_typeof(NEW.events)<>'array' THEN RAISE EXCEPTION 'Calendar events must be an array'; END IF;
  FOR event IN SELECT * FROM jsonb_array_elements(NEW.events) LOOP
   IF event->>'semesterId' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM "Semester" m WHERE m.id=event->>'semesterId' AND m."academicSessionId"=s.id AND m."institutionId"=NEW."institutionId") THEN RAISE EXCEPTION 'Calendar event semester does not belong to this session'; END IF;
   IF EXISTS(SELECT 1 FROM "Semester" m WHERE m.id=event->>'semesterId' AND m."institutionId"=NEW."institutionId" AND m."completedAt" IS NOT NULL) THEN
    IF TG_OP='INSERT' THEN RAISE EXCEPTION 'Completed semester events are immutable'; END IF;
    IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(OLD.events) old_event WHERE old_event=event) THEN RAISE EXCEPTION 'Completed semester events are immutable'; END IF;
   END IF;
  END LOOP;
  IF TG_OP='UPDATE' THEN
   FOR previous IN SELECT * FROM jsonb_array_elements(OLD.events) LOOP
    IF EXISTS(SELECT 1 FROM "Semester" m WHERE m.id=previous->>'semesterId' AND m."institutionId"=NEW."institutionId" AND m."completedAt" IS NOT NULL) AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.events) next_event WHERE next_event=previous) THEN RAISE EXCEPTION 'Completed semester events are immutable'; END IF;
   END LOOP;
  END IF;
 END IF;
 RETURN NEW;
END $$;
-- Preparation in a future semester is allowed; actual academic actions still require the current period.
DO $$ DECLARE tab text; BEGIN
 FOREACH tab IN ARRAY ARRAY['AcademicCalendar','AcademicAnnouncement','AcademicTimeFrame','TimetableEntry'] LOOP
  EXECUTE format('DROP TRIGGER IF EXISTS academic_operation_period ON %I',tab);
  EXECUTE format('CREATE TRIGGER academic_operation_period BEFORE INSERT OR UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION academic_preparation_period()',tab);
 END LOOP;
END $$;
CREATE OR REPLACE FUNCTION academic_change_append_only() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Academic history is append-only'; END $$;
DROP TRIGGER IF EXISTS academic_change_append_only ON "AcademicOperationChange";
CREATE TRIGGER academic_change_append_only BEFORE UPDATE OR DELETE ON "AcademicOperationChange" FOR EACH ROW EXECUTE FUNCTION academic_change_append_only();
CREATE OR REPLACE FUNCTION academic_completed_semester() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF OLD."completedAt" IS NOT NULL AND to_jsonb(NEW) IS DISTINCT FROM to_jsonb(OLD) THEN RAISE EXCEPTION 'Completed semester is immutable'; END IF;RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS academic_completed_semester ON "Semester";
CREATE TRIGGER academic_completed_semester BEFORE UPDATE ON "Semester" FOR EACH ROW EXECUTE FUNCTION academic_completed_semester();
ALTER TABLE "AcademicCalendar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AcademicAnnouncement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AcademicOperationChange" ENABLE ROW LEVEL SECURITY;

-- This check is inside the database transaction and takes the same lock as period closure and timeline edits.
CREATE OR REPLACE FUNCTION academic_registration_timeline() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE activity "TimeFrameType"; timeframe_row "AcademicTimeFrame"; actor_role TEXT; BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(NEW."institutionId" || ':academic-period'));
 IF TG_OP='UPDATE' AND NEW.status IS NOT DISTINCT FROM OLD.status THEN RETURN NEW; END IF;
 activity:=CASE WHEN TG_OP='INSERT' OR (TG_OP='UPDATE' AND OLD.status='REJECTED') THEN 'COURSE_REGISTRATION'::"TimeFrameType" ELSE 'COURSE_REGISTRATION_APPROVAL'::"TimeFrameType" END;
 actor_role:=CASE WHEN activity='COURSE_REGISTRATION' THEN 'STUDENT' WHEN OLD.status='PENDING_HOD' THEN 'HOD' ELSE 'FACULTY' END;
 SELECT * INTO timeframe_row FROM "AcademicTimeFrame" WHERE "institutionId"=NEW."institutionId" AND "academicSessionId"=NEW."academicSessionId" AND "semesterId"=NEW."semesterId" AND type=activity;
 IF NOT FOUND OR (timeframe_row.audience<>'ALL' AND timeframe_row.audience<>actor_role) OR timeframe_row.state<>'SCHEDULED' OR (clock_timestamp() AT TIME ZONE 'UTC')<timeframe_row."startDate" OR (clock_timestamp() AT TIME ZONE 'UTC')>=timeframe_row."endDate" THEN RAISE EXCEPTION 'The required registration timeline is closed or not configured'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS academic_registration_timeline ON "CourseRegistration";
CREATE TRIGGER academic_registration_timeline BEFORE INSERT OR UPDATE ON "CourseRegistration" FOR EACH ROW EXECUTE FUNCTION academic_registration_timeline();

-- Returned result sheets retain their existing deadline exception, never an exception to a closed period.
CREATE OR REPLACE FUNCTION academic_result_period() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE sem "Semester"; window_row "AcademicTimeFrame"; BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(NEW."institutionId" || ':academic-period'));
 SELECT * INTO sem FROM "Semester" WHERE id=NEW."semesterId" AND "institutionId"=NEW."institutionId" AND "academicSessionId"=NEW."academicSessionId";
 IF NOT FOUND OR NOT sem."isCurrent" OR NOT sem."isActive" OR sem."completedAt" IS NOT NULL OR NOT EXISTS(SELECT 1 FROM "AcademicSession" s WHERE s.id=sem."academicSessionId" AND s."institutionId"=sem."institutionId" AND s."isCurrent" AND s."isActive" AND s."completedAt" IS NULL) THEN RAISE EXCEPTION 'Results require the active academic period'; END IF;
 IF NEW.status='SUBMITTED' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status) AND (TG_OP='INSERT' OR OLD."returnedAt" IS NULL) THEN
  SELECT * INTO window_row FROM "AcademicTimeFrame" WHERE "institutionId"=NEW."institutionId" AND "academicSessionId"=NEW."academicSessionId" AND "semesterId"=NEW."semesterId" AND type='RESULT_UPLOAD';
  IF NOT FOUND OR window_row.state<>'SCHEDULED' OR window_row.audience NOT IN ('ALL','FACULTY') OR (clock_timestamp() AT TIME ZONE 'UTC')<window_row."startDate" OR (clock_timestamp() AT TIME ZONE 'UTC')>=window_row."endDate" THEN RAISE EXCEPTION 'Result submission timeline is closed'; END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS academic_result_period ON "Result";
CREATE TRIGGER academic_result_period BEFORE INSERT OR UPDATE ON "Result" FOR EACH ROW EXECUTE FUNCTION academic_result_period();
COMMIT;
