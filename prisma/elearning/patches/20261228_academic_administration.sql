-- Requires ownership, per-school keys and 20261226_curriculum_management.sql.
-- Additive only: no academic records or curricula are deleted or automatically assigned.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "startYear" INTEGER;
ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "endYear" INTEGER;
ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "activatedAt" TIMESTAMP(3);
ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);
ALTER TABLE "AcademicSession" ADD COLUMN IF NOT EXISTS "assignmentsLockedAt" TIMESTAMP(3);
-- Only infer structured years from unambiguous legacy names. No inferred completion or activation timestamps.
UPDATE "AcademicSession" SET "startYear"=substring("name" from 1 for 4)::integer,
 "endYear"=substring("name" from 6 for 4)::integer
 WHERE "startYear" IS NULL AND "completedAt" IS NULL AND "isActive" AND "name" ~ '^[0-9]{4}/[0-9]{4}( Session)?$';
ALTER TABLE "Semester" ALTER COLUMN "startDate" DROP NOT NULL;
ALTER TABLE "Semester" ALTER COLUMN "endDate" DROP NOT NULL;
ALTER TABLE "Semester" ADD COLUMN IF NOT EXISTS "semesterSlotId" TEXT;
ALTER TABLE "Semester" ADD COLUMN IF NOT EXISTS "activatedAt" TIMESTAMP(3);
ALTER TABLE "Semester" ADD COLUMN IF NOT EXISTS "deactivatedAt" TIMESTAMP(3);
UPDATE "AcademicSession" a SET "assignmentsLockedAt"=CURRENT_TIMESTAMP
 WHERE a."assignmentsLockedAt" IS NULL AND EXISTS (SELECT 1 FROM "Semester" s WHERE s."academicSessionId"=a.id AND s."isCurrent");
CREATE TABLE IF NOT EXISTS "CurriculumAssignment" (
 "id" TEXT PRIMARY KEY, "institutionId" TEXT NOT NULL DEFAULT academic_owner_required(),
 "academicSessionId" TEXT NOT NULL, "level" INTEGER NOT NULL CHECK ("level">0 AND "level"%100=0),
 "curriculumId" TEXT NOT NULL, "assignedByUserId" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "CurriculumAssignment_institutionId_id_key" ON "CurriculumAssignment"("institutionId","id");
CREATE UNIQUE INDEX IF NOT EXISTS "CurriculumAssignment_institutionId_academicSessionId_level_key" ON "CurriculumAssignment"("institutionId","academicSessionId","level");
CREATE INDEX IF NOT EXISTS "CurriculumAssignment_institutionId_curriculumId_idx" ON "CurriculumAssignment"("institutionId","curriculumId");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_year_range_key" ON "AcademicSession"("institutionId","startYear","endYear") WHERE "startYear" IS NOT NULL AND "endYear" IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicSession_one_current_per_institution" ON "AcademicSession"("institutionId") WHERE "isCurrent";
CREATE UNIQUE INDEX IF NOT EXISTS "Semester_one_current_per_institution" ON "Semester"("institutionId") WHERE "isCurrent";
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='CurriculumAssignment_session_owner_fkey') THEN
 ALTER TABLE "CurriculumAssignment" ADD CONSTRAINT "CurriculumAssignment_session_owner_fkey" FOREIGN KEY("institutionId","academicSessionId") REFERENCES "AcademicSession"("institutionId","id") ON DELETE RESTRICT;
 ALTER TABLE "CurriculumAssignment" ADD CONSTRAINT "CurriculumAssignment_curriculum_owner_fkey" FOREIGN KEY("institutionId","curriculumId") REFERENCES "Curriculum"("institutionId","id") ON DELETE RESTRICT;
 ALTER TABLE "Semester" ADD CONSTRAINT "Semester_definition_owner_fkey" FOREIGN KEY("institutionId","semesterSlotId") REFERENCES "SemesterSlot"("institutionId","id") ON DELETE RESTRICT;
 END IF;
END $$;
-- Preserve legacy offerings and add a semester identity so blueprints can be reused without sharing classrooms/materials.
ALTER TABLE "CourseOffering" ADD COLUMN IF NOT EXISTS "semesterId" TEXT;
UPDATE "CourseOffering" o SET "semesterId"=c."semesterId" FROM "CurriculumCourse" cc JOIN "Curriculum" c ON c.id=cc."curriculumId" AND c."institutionId"=cc."institutionId"
 WHERE o."curriculumCourseId"=cc.id AND o."institutionId"=cc."institutionId" AND o."semesterId" IS NULL AND c."semesterId" IS NOT NULL;
DROP INDEX IF EXISTS "CourseOffering_curriculumCourseId_key";
CREATE UNIQUE INDEX IF NOT EXISTS "CourseOffering_institutionId_curriculumCourseId_semesterId_key" ON "CourseOffering"("institutionId","curriculumCourseId","semesterId");
CREATE UNIQUE INDEX IF NOT EXISTS "CourseOffering_legacy_allocation_key" ON "CourseOffering"("institutionId","curriculumCourseId") WHERE "semesterId" IS NULL;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='CourseOffering_semester_owner_fkey') THEN
 ALTER TABLE "CourseOffering" ADD CONSTRAINT "CourseOffering_semester_owner_fkey" FOREIGN KEY("institutionId","semesterId") REFERENCES "Semester"("institutionId","id") ON DELETE RESTRICT;
 END IF;
END $$;
CREATE INDEX IF NOT EXISTS "Semester_owner_dates_idx" ON "Semester"("institutionId","startDate","endDate");
CREATE OR REPLACE FUNCTION academic_period_integrity() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE owner text; parent "AcademicSession"; BEGIN
 owner := CASE WHEN TG_OP='DELETE' THEN OLD."institutionId" ELSE NEW."institutionId" END;
 PERFORM pg_advisory_xact_lock(hashtext(owner || ':academic-period'));
 IF TG_TABLE_NAME='AcademicSession' THEN
  IF TG_OP IN ('UPDATE','DELETE') AND (OLD."completedAt" IS NOT NULL OR NOT OLD."isActive") THEN RAISE EXCEPTION 'Completed sessions are immutable'; END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  IF NEW."completedAt" IS NOT NULL AND (NEW."isCurrent" OR EXISTS(SELECT 1 FROM "Semester" s WHERE s."institutionId"=owner AND s."academicSessionId"=NEW.id AND s."isCurrent")) THEN RAISE EXCEPTION 'Deactivate semester before completing session'; END IF;
  IF NEW."isCurrent" AND NOT NEW."isActive" THEN RAISE EXCEPTION 'Current session must be active'; END IF;
 ELSIF TG_TABLE_NAME='Semester' THEN
  IF TG_OP='UPDATE' AND (NEW."academicSessionId"<>OLD."academicSessionId" OR (OLD."semesterSlotId" IS NOT NULL AND NEW."semesterSlotId" IS DISTINCT FROM OLD."semesterSlotId") OR (OLD."semesterSlotId" IS NULL AND NEW."semesterSlotId" IS NOT NULL AND NOT EXISTS(SELECT 1 FROM "SemesterSlot" d WHERE d.id=NEW."semesterSlotId" AND d."institutionId"=NEW."institutionId" AND d.name=OLD.name)) OR NEW.name<>OLD.name OR NEW.sequence<>OLD.sequence) THEN RAISE EXCEPTION 'Semester identities are immutable snapshots'; END IF;
  SELECT * INTO parent FROM "AcademicSession" WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD."academicSessionId" ELSE NEW."academicSessionId" END AND "institutionId"=owner;
  IF parent."completedAt" IS NOT NULL OR NOT parent."isActive" THEN RAISE EXCEPTION 'Completed semester configuration is immutable'; END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  IF NEW."isCurrent" AND (NOT NEW."isActive" OR NOT parent."isCurrent" OR NOT parent."isActive" OR NEW."startDate" IS NULL OR NEW."endDate" IS NULL OR NEW."endDate"<=NEW."startDate") THEN RAISE EXCEPTION 'Active semester requires active session and valid dates'; END IF;
  IF (TG_OP='INSERT' OR NEW."startDate" IS DISTINCT FROM OLD."startDate" OR NEW."endDate" IS DISTINCT FROM OLD."endDate") AND NEW."startDate" IS NOT NULL AND NEW."endDate" IS NOT NULL THEN
   IF NEW."endDate"<=NEW."startDate" THEN RAISE EXCEPTION 'Invalid semester dates'; END IF;
   IF EXISTS(SELECT 1 FROM "Semester" s WHERE s."institutionId"=owner AND s.id<>NEW.id AND s."startDate"<=NEW."endDate" AND s."endDate">=NEW."startDate") THEN RAISE EXCEPTION 'Overlapping semester dates'; END IF;
  END IF;
 ELSE
  IF TG_OP='UPDATE' AND (NEW."academicSessionId"<>OLD."academicSessionId" OR NEW.level<>OLD.level) THEN RAISE EXCEPTION 'Curriculum assignment identities are immutable'; END IF;
  SELECT * INTO parent FROM "AcademicSession" WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD."academicSessionId" ELSE NEW."academicSessionId" END AND "institutionId"=owner;
  IF parent."completedAt" IS NOT NULL OR NOT parent."isActive" OR parent."assignmentsLockedAt" IS NOT NULL THEN RAISE EXCEPTION 'Session curriculum assignments are locked'; END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  IF NOT EXISTS(SELECT 1 FROM "Curriculum" c WHERE c.id=NEW."curriculumId" AND c."institutionId"=owner AND c."programmeId" IS NULL AND c.status='PUBLISHED' AND c."publishedAt" IS NOT NULL AND c."isActive") THEN RAISE EXCEPTION 'Only eligible published curricula can be assigned'; END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS academic_session_integrity ON "AcademicSession";
CREATE TRIGGER academic_session_integrity BEFORE INSERT OR UPDATE OR DELETE ON "AcademicSession" FOR EACH ROW EXECUTE FUNCTION academic_period_integrity();
DROP TRIGGER IF EXISTS academic_semester_integrity ON "Semester";
CREATE TRIGGER academic_semester_integrity BEFORE INSERT OR UPDATE OR DELETE ON "Semester" FOR EACH ROW EXECUTE FUNCTION academic_period_integrity();
DROP TRIGGER IF EXISTS academic_assignment_integrity ON "CurriculumAssignment";
CREATE TRIGGER academic_assignment_integrity BEFORE INSERT OR UPDATE OR DELETE ON "CurriculumAssignment" FOR EACH ROW EXECUTE FUNCTION academic_period_integrity();
CREATE OR REPLACE FUNCTION preserve_assigned_curriculum() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cid text; owner text; BEGIN
 IF TG_TABLE_NAME='Curriculum' THEN cid:=OLD.id;
 ELSIF TG_OP='INSERT' THEN cid:=NEW."curriculumId";
 ELSE cid:=OLD."curriculumId"; END IF;
 owner := CASE WHEN TG_OP='INSERT' THEN NEW."institutionId" ELSE OLD."institutionId" END;
 PERFORM pg_advisory_xact_lock(hashtext(owner || ':academic-period'));
 IF EXISTS(SELECT 1 FROM "CurriculumAssignment" a WHERE a."institutionId"=owner AND a."curriculumId"=cid) THEN
  IF TG_TABLE_NAME='CurriculumCourse' OR TG_OP='DELETE' THEN RAISE EXCEPTION 'Assigned curriculum requirements are immutable'; END IF;
  IF (to_jsonb(NEW)-'updatedAt') IS DISTINCT FROM (to_jsonb(OLD)-'updatedAt') THEN RAISE EXCEPTION 'Assigned curriculum publication must be preserved'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS preserve_assigned_curriculum ON "Curriculum";
CREATE TRIGGER preserve_assigned_curriculum BEFORE UPDATE OR DELETE ON "Curriculum" FOR EACH ROW EXECUTE FUNCTION preserve_assigned_curriculum();
DROP TRIGGER IF EXISTS preserve_assigned_allocations ON "CurriculumCourse";
CREATE TRIGGER preserve_assigned_allocations BEFORE INSERT OR UPDATE OR DELETE ON "CurriculumCourse" FOR EACH ROW EXECUTE FUNCTION preserve_assigned_curriculum();
-- Prevent a period from deactivating between an operational permission check and its write.
-- These checks concern current mutations only; SELECTs and historical result reads remain available.
CREATE OR REPLACE FUNCTION academic_operation_period() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE owner text; semid text; sessionid text; offeringid text; registrationid text; classroomid text; parent "Semester"; BEGIN
 owner := CASE WHEN TG_OP='DELETE' THEN OLD."institutionId" ELSE NEW."institutionId" END;
 PERFORM pg_advisory_xact_lock(hashtext(owner || ':academic-period'));
 IF TG_TABLE_NAME IN ('AcademicTimeFrame','TimetableEntry','CourseRegistration') THEN
  IF TG_OP='DELETE' THEN semid:=OLD."semesterId"; sessionid:=OLD."academicSessionId";
  ELSE semid:=NEW."semesterId"; sessionid:=NEW."academicSessionId"; END IF;
 ELSIF TG_TABLE_NAME='CourseRegistrationItem' THEN
  registrationid:=CASE WHEN TG_OP='DELETE' THEN OLD."courseRegistrationId" ELSE NEW."courseRegistrationId" END;
  SELECT "semesterId","academicSessionId" INTO semid,sessionid FROM "CourseRegistration" WHERE id=registrationid AND "institutionId"=owner;
 ELSIF TG_TABLE_NAME IN ('ClassroomQuestion','ClassroomPoll') THEN
  classroomid:=CASE WHEN TG_OP='DELETE' THEN OLD."sessionId" ELSE NEW."sessionId" END;
  SELECT "courseOfferingId" INTO offeringid FROM "ClassroomSession" WHERE id=classroomid AND "institutionId"=owner;
 ELSIF TG_TABLE_NAME='ClassroomQuestionVote' THEN
  SELECT s."courseOfferingId" INTO offeringid FROM "ClassroomQuestion" q JOIN "ClassroomSession" s ON s.id=q."sessionId" AND s."institutionId"=q."institutionId" WHERE q.id=NEW."questionId" AND q."institutionId"=owner;
 ELSIF TG_TABLE_NAME='ClassroomPollResponse' THEN
  SELECT s."courseOfferingId" INTO offeringid FROM "ClassroomPoll" p JOIN "ClassroomSession" s ON s.id=p."sessionId" AND s."institutionId"=p."institutionId" WHERE p.id=NEW."pollId" AND p."institutionId"=owner;
 ELSIF TG_TABLE_NAME='CourseOffering' THEN
  IF TG_OP='UPDATE' AND (NEW."curriculumCourseId"<>OLD."curriculumCourseId" OR (OLD."semesterId" IS NOT NULL AND NEW."semesterId" IS DISTINCT FROM OLD."semesterId")) THEN RAISE EXCEPTION 'Teaching offering identities are immutable'; END IF;
  semid:=CASE WHEN TG_OP='DELETE' THEN OLD."semesterId" ELSE NEW."semesterId" END;
  IF semid IS NULL THEN
   SELECT c."semesterId" INTO semid FROM "CurriculumCourse" cc JOIN "Curriculum" c ON c.id=cc."curriculumId" WHERE cc.id=NEW."curriculumCourseId" AND cc."institutionId"=owner;
   NEW."semesterId":=semid;
  END IF;
 ELSE
  offeringid:=CASE WHEN TG_OP='DELETE' THEN OLD."courseOfferingId" ELSE NEW."courseOfferingId" END;
 END IF;
 IF offeringid IS NOT NULL THEN
  SELECT COALESCE(o."semesterId",c."semesterId") INTO semid FROM "CourseOffering" o JOIN "CurriculumCourse" cc ON cc.id=o."curriculumCourseId" JOIN "Curriculum" c ON c.id=cc."curriculumId" WHERE o.id=offeringid AND o."institutionId"=owner;
 END IF;
 SELECT * INTO parent FROM "Semester" WHERE id=semid AND "institutionId"=owner;
 IF NOT FOUND OR NOT parent."isCurrent" OR NOT parent."isActive" OR (sessionid IS NOT NULL AND parent."academicSessionId"<>sessionid) OR NOT EXISTS(SELECT 1 FROM "AcademicSession" a WHERE a.id=parent."academicSessionId" AND a."institutionId"=owner AND a."isCurrent" AND a."isActive" AND a."completedAt" IS NULL) THEN
  RAISE EXCEPTION 'Academic Operations requires the active session and semester';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
-- Operational inserts/updates are protected. Deleting data is separately authorized; historical retention is enforced by FKs.
DO $$ DECLARE tab text; BEGIN
 FOREACH tab IN ARRAY ARRAY['AcademicTimeFrame','TimetableEntry','CourseRegistration','CourseRegistrationItem','CourseOffering','CourseOfferingLecturer','CourseOfferingDay','StudentCourseRegistration','CourseMaterial','ClassroomSession','ClassroomQuestion','ClassroomQuestionVote','ClassroomPoll','ClassroomPollResponse'] LOOP
  IF tab = 'CourseOfferingDay' AND to_regclass(format('%I', tab)) IS NULL THEN CONTINUE; END IF;
  EXECUTE format('DROP TRIGGER IF EXISTS academic_operation_period ON %I',tab);
  EXECUTE format('CREATE TRIGGER academic_operation_period BEFORE INSERT OR UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION academic_operation_period()',tab);
 END LOOP;
END $$;
CREATE OR REPLACE FUNCTION preserve_assigned_course() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(OLD."institutionId" || ':academic-period'));
 IF (to_jsonb(NEW)-'updatedAt') IS DISTINCT FROM (to_jsonb(OLD)-'updatedAt') AND EXISTS(SELECT 1 FROM "CurriculumCourse" cc JOIN "CurriculumAssignment" a ON a."curriculumId"=cc."curriculumId" AND a."institutionId"=cc."institutionId" WHERE cc."courseId"=OLD.id AND cc."institutionId"=OLD."institutionId") THEN
  RAISE EXCEPTION 'Courses used by assigned curricula must be preserved';
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS preserve_assigned_course ON "Course";
CREATE TRIGGER preserve_assigned_course BEFORE UPDATE ON "Course" FOR EACH ROW EXECUTE FUNCTION preserve_assigned_course();
-- Programme additions/duration changes otherwise change the required levels beneath a running session.
CREATE OR REPLACE FUNCTION protect_running_programme_structure() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(NEW."institutionId" || ':academic-period'));
 IF TG_OP='INSERT' OR NEW."durationYears" IS DISTINCT FROM OLD."durationYears" THEN
  IF EXISTS(SELECT 1 FROM "AcademicSession" a WHERE a."institutionId"=NEW."institutionId" AND a."isCurrent" AND a."assignmentsLockedAt" IS NOT NULL) THEN RAISE EXCEPTION 'Programme structure is locked during a running academic session'; END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS protect_running_programme_structure ON "Program";
CREATE TRIGGER protect_running_programme_structure BEFORE INSERT OR UPDATE ON "Program" FOR EACH ROW EXECUTE FUNCTION protect_running_programme_structure();
-- Link only an unlinked, editable legacy semester to its own same-name definition.
-- Existing links and historical identities remain immutable. Run after installing the current integrity function.
UPDATE "Semester" s SET "semesterSlotId"=d.id FROM "SemesterSlot" d, "AcademicSession" a
 WHERE s."institutionId"=d."institutionId" AND s.name=d.name AND s."semesterSlotId" IS NULL
 AND a.id=s."academicSessionId" AND a."institutionId"=s."institutionId" AND a."isActive" AND a."completedAt" IS NULL;
ALTER TABLE "CurriculumAssignment" ENABLE ROW LEVEL SECURITY;
COMMIT;
