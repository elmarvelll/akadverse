import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@/generated/prisma-elearning";

it("upgrades populated legacy tables without losing records, is repeatable, and enforces tenant/allocation constraints", { timeout: 300000 }, async () => {
  // helpers/env pins this process to guarded disposable local test databases.
  const schema = `curriculum_patch_${randomUUID().replaceAll("-", "")}`;
  const root = new PrismaClient();
  const dir = mkdtempSync(join(tmpdir(), "akadverse-curriculum-patch-"));
  const url = new URL(process.env.ELEARNING_DATABASE_URL!); url.searchParams.set("schema", schema);
  const db = new PrismaClient({ datasourceUrl: url.toString() });
  function sql(text: string) {
    const file = join(dir, "patch.sql");
    writeFileSync(file, `SET search_path TO "${schema}";\n${text}`);
    const result = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "db", "execute", "--url", url.toString(), "--file", file], { encoding: "utf8", timeout: 90000 });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
  try {
    await root.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);
    sql(`
      CREATE FUNCTION academic_owner_required() RETURNS text LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Owner required'; END $$;
      CREATE TABLE "AcademicWorkspace" ("institutionId" text PRIMARY KEY, "semesterNames" text[] NOT NULL);
      CREATE TABLE "Program" ("id" text PRIMARY KEY, "institutionId" text NOT NULL, UNIQUE ("institutionId", "id"));
      CREATE TABLE "Semester" ("id" text PRIMARY KEY, "institutionId" text NOT NULL, "name" text NOT NULL, "sequence" integer NOT NULL);
      CREATE TABLE "Course" ("id" text PRIMARY KEY, "institutionId" text NOT NULL);
      CREATE TABLE "Curriculum" ("id" text PRIMARY KEY, "institutionId" text NOT NULL, "programmeId" text NOT NULL, "academicSessionId" text NOT NULL, "semesterId" text NOT NULL, "version" integer NOT NULL, UNIQUE ("institutionId", "id"));
      CREATE TABLE "CurriculumCourse" ("id" text PRIMARY KEY, "institutionId" text NOT NULL, "curriculumId" text NOT NULL, "courseId" text NOT NULL, "level" integer NOT NULL, "creditUnits" integer NOT NULL, CONSTRAINT "CurriculumCourse_curriculumId_fkey" FOREIGN KEY ("curriculumId") REFERENCES "Curriculum"("id") ON DELETE CASCADE);
      CREATE UNIQUE INDEX "CurriculumCourse_curriculumId_courseId_key" ON "CurriculumCourse" ("curriculumId", "courseId");
      CREATE TABLE "ExistingRegistration" ("id" text PRIMARY KEY, "courseId" text NOT NULL REFERENCES "Course"("id") ON DELETE RESTRICT);
      INSERT INTO "AcademicWorkspace" VALUES ('a', ARRAY['Autumn','Spring']), ('b', ARRAY['Autumn','Spring']);
      INSERT INTO "Program" VALUES ('p','a'), ('p2','a'), ('foreign','b');
      INSERT INTO "Semester" VALUES ('s','a','Autumn',1);
      INSERT INTO "Course" VALUES ('course','a');
      INSERT INTO "Curriculum" VALUES ('v1','a','p','session','s',1), ('v2','a','p','session','s',2);
      INSERT INTO "CurriculumCourse" VALUES ('old-allocation','a','v1','course',100,3);
      INSERT INTO "ExistingRegistration" VALUES ('existing-student-registration','course');
    `);
    const patch = readFileSync("prisma/elearning/patches/20261226_curriculum_management.sql", "utf8");
    sql(patch); sql(patch);
    const curricula = await db.$queryRawUnsafe<{ id: string; versionGroup: string }[]>('SELECT "id", "versionGroup" FROM "Curriculum" ORDER BY "id"');
    assert.equal(curricula.length, 2); assert.equal(curricula[0].versionGroup, curricula[1].versionGroup);
    const rows = await db.$queryRawUnsafe<{ programmeId: string; semesterSlotId: string; creditUnits: number }[]>('SELECT * FROM "CurriculumCourse"');
    assert.equal(rows.length, 1); assert.equal(rows[0].programmeId, "p"); assert.ok(rows[0].semesterSlotId); assert.equal(rows[0].creditUnits, 3);
    assert.equal((await db.$queryRawUnsafe<unknown[]>('SELECT * FROM "ExistingRegistration"')).length, 1);
    await assert.rejects(db.$executeRawUnsafe('DELETE FROM "Curriculum" WHERE "id" = \'v1\''));
    await db.$executeRawUnsafe('INSERT INTO "Curriculum" ("id","institutionId","version","versionGroup") VALUES (\'blueprint\',\'a\',1,\'new-lineage\')');
    const insert = (id: string, programme: string) => db.$executeRawUnsafe('INSERT INTO "CurriculumCourse" ("id","institutionId","curriculumId","courseId","programmeId","semesterSlotId","level","creditUnits") VALUES ($1,\'a\',\'blueprint\',\'course\',$2,$3,100,3)', id, programme, rows[0].semesterSlotId);
    await insert("first", "p"); await insert("second-programme", "p2");
    await assert.rejects(insert("duplicate", "p"));
    await assert.rejects(insert("foreign-programme", "foreign"));
    await assert.rejects(db.$executeRawUnsafe('INSERT INTO "CurriculumCourse" ("id","institutionId","curriculumId","courseId","level","creditUnits") VALUES (\'missing-context\',\'a\',\'blueprint\',\'course\',100,3)'));
  } finally {
    await db.$disconnect();
    await root.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await root.$disconnect(); rmSync(dir, { recursive: true, force: true });
  }
});
