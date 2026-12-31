import '@tests/helpers/env';
import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
it('upgrades SQL-created calendar uniqueness without losing legacy records and can run twice',()=>{
 const schema='dapu_rollout_'+randomUUID().replaceAll('-','');mkdirSync('.local/diagnostics',{recursive:true});const file=resolve('.local/diagnostics/'+schema+'.sql');
 const patch=readFileSync('prisma/elearning/patches/20261229_dapu_imports.sql','utf8');
 const run=(sql:string)=>{writeFileSync(file,sql);return spawnSync(process.execPath,['node_modules/prisma/build/index.js','db','execute','--schema','prisma/elearning/schema.prisma','--file',file],{encoding:'utf8',env:{...process.env}});};
 const initial=`CREATE SCHEMA "${schema}"; SET search_path TO "${schema}",public;
 CREATE TYPE "DayOfWeek" AS ENUM ('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY');
 CREATE TABLE "AcademicWorkspace" ("institutionId" TEXT PRIMARY KEY);
 CREATE TABLE "AcademicSession" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL, UNIQUE("institutionId",id));
 CREATE TABLE "Semester" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL, UNIQUE("institutionId",id));
 CREATE TABLE "CurriculumCourse" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL, UNIQUE("institutionId",id));
 CREATE TABLE "TimetableEntry" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL, UNIQUE("institutionId",id));
 CREATE TABLE "AcademicCalendar" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL,"academicSessionId" TEXT NOT NULL,UNIQUE("institutionId","academicSessionId"));
 INSERT INTO "AcademicWorkspace" VALUES ('tenant'); INSERT INTO "AcademicSession" VALUES ('session','tenant'); INSERT INTO "AcademicCalendar" VALUES ('legacy','tenant','session');
 `;
 try{const result=run(initial+patch+'\n'+patch+`\nDO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM "AcademicCalendar" WHERE id='legacy' AND "semesterId" IS NULL) THEN RAISE EXCEPTION 'Legacy calendar lost'; END IF; END $$;`);assert.equal(result.status,0,result.stderr||result.stdout);}finally{const cleanup=run(`DROP SCHEMA IF EXISTS "${schema}" CASCADE;`);assert.equal(cleanup.status,0,cleanup.stderr);unlinkSync(file);}
});

it('removes the venue registry while preserving free-text venues and all timetable rows, and can run twice',()=>{
 const schema='venue_rollout_'+randomUUID().replaceAll('-','');const file=resolve('.local/diagnostics/'+schema+'.sql');
 const patch=readFileSync('prisma/elearning/patches/20261229_plain_timetable_venues.sql','utf8');
 const run=(sql:string)=>{writeFileSync(file,sql);return spawnSync(process.execPath,['node_modules/prisma/build/index.js','db','execute','--schema','prisma/elearning/schema.prisma','--file',file],{encoding:'utf8',env:{...process.env}});};
 const initial=`CREATE SCHEMA "${schema}";SET search_path TO "${schema}",public;
 CREATE TABLE "AcademicVenue" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL,name TEXT NOT NULL);
 CREATE TABLE "TimetableEntry" (id TEXT PRIMARY KEY,"institutionId" TEXT NOT NULL,venue TEXT NOT NULL,"venueId" TEXT REFERENCES "AcademicVenue"(id));
 INSERT INTO "AcademicVenue" VALUES ('v','school','EI Lab');INSERT INTO "TimetableEntry" VALUES ('one','school','LT1','v'),('two','school','','v');`;
 try{const result=run(initial+patch+'\n'+patch+`\nDO $$ BEGIN IF (SELECT count(*) FROM "TimetableEntry")<>2 OR (SELECT venue FROM "TimetableEntry" WHERE id='one')<>'LT1' OR (SELECT venue FROM "TimetableEntry" WHERE id='two')<>'EI Lab' OR to_regclass('"${schema}"."AcademicVenue"') IS NOT NULL THEN RAISE EXCEPTION 'Venue removal did not preserve timetable text'; END IF; END $$;`);assert.equal(result.status,0,result.stderr||result.stdout);}finally{const cleanup=run(`DROP SCHEMA IF EXISTS "${schema}" CASCADE;`);assert.equal(cleanup.status,0,cleanup.stderr);unlinkSync(file);}
});

it('retires optional teaching-day storage while preserving actual timetable days, offerings and lecturers',()=>{
 const schema='teaching_days_'+randomUUID().replaceAll('-','');const file=resolve('.local/diagnostics/'+schema+'.sql');
 const patch=readFileSync('prisma/elearning/patches/20261229_remove_optional_teaching_days.sql','utf8');
 const run=(sql:string)=>{writeFileSync(file,sql);return spawnSync(process.execPath,['node_modules/prisma/build/index.js','db','execute','--schema','prisma/elearning/schema.prisma','--file',file],{encoding:'utf8',env:{...process.env}});};
 const initial=`CREATE SCHEMA "${schema}";SET search_path TO "${schema}",public;
 CREATE TABLE "AcademicWorkspace" ("institutionId" TEXT PRIMARY KEY,"timeZone" TEXT,"timetableWeekendDays" TEXT[]);
 CREATE TABLE "CourseOffering" (id TEXT PRIMARY KEY);CREATE TABLE "CourseOfferingLecturer" (id TEXT PRIMARY KEY,"courseOfferingId" TEXT REFERENCES "CourseOffering"(id));
 CREATE TABLE "CourseOfferingDay" (id TEXT PRIMARY KEY,"courseOfferingId" TEXT REFERENCES "CourseOffering"(id),"dayOfWeek" TEXT);
 CREATE TABLE "TimetableEntry" (id TEXT PRIMARY KEY,"dayOfWeek" TEXT);
 INSERT INTO "AcademicWorkspace" VALUES ('school','Africa/Lagos',ARRAY['SATURDAY']);INSERT INTO "CourseOffering" VALUES ('offering');INSERT INTO "CourseOfferingLecturer" VALUES ('lecturer','offering');INSERT INTO "CourseOfferingDay" VALUES ('preference','offering','MONDAY');INSERT INTO "TimetableEntry" VALUES ('meeting','SATURDAY');`;
 try{const result=run(initial+patch+'\n'+patch+`\nDO $$ BEGIN IF (SELECT "timeZone" FROM "AcademicWorkspace")<>'Africa/Lagos' OR (SELECT "dayOfWeek" FROM "TimetableEntry")<>'SATURDAY' OR (SELECT count(*) FROM "CourseOffering")<>1 OR (SELECT count(*) FROM "CourseOfferingLecturer")<>1 OR to_regclass('"${schema}"."CourseOfferingDay"') IS NOT NULL OR EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='${schema}' AND table_name='AcademicWorkspace' AND column_name='timetableWeekendDays') THEN RAISE EXCEPTION 'Teaching-day retirement changed actual teaching records'; END IF; END $$;`);assert.equal(result.status,0,result.stderr||result.stdout);}finally{const cleanup=run(`DROP SCHEMA IF EXISTS "${schema}" CASCADE;`);assert.equal(cleanup.status,0,cleanup.stderr);unlinkSync(file);}
});
