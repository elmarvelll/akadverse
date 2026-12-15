import "../helpers/env";
import { after, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { elearningDb } from "@/lib/db/elearning";
import { courseScenario } from "../helpers/elearning-fixtures";
import { LEGACY_WORKSPACE_KEY } from "@/services/institutions/policy";

after(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });
it("additive migration preserves pre-existing credentials and enforces institutional foreign keys", async () => {
  const schema = `institution_migration_${randomUUID().replaceAll("-", "")}`;
  const sql = readFileSync("prisma/migrations/20261213120000_institution_foundation/migration.sql", "utf8");
  const rollback = new Error("rollback synthetic rehearsal");
  await assert.rejects(prisma.$transaction(async tx => {
    await tx.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);
    await tx.$executeRawUnsafe(`SET LOCAL search_path TO "${schema}", public`);
    await tx.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT PRIMARY KEY, "password" TEXT NOT NULL)');
    await tx.$executeRawUnsafe('INSERT INTO "User" VALUES (\'legacy-test\', \'untouched-synthetic-hash\')');
    for (const statement of sql.split(";").filter(s => s.trim())) await tx.$executeRawUnsafe(statement);
    const rows = await tx.$queryRawUnsafe<{ password: string }[]>('SELECT "password" FROM "User" WHERE "id" = \'legacy-test\'');
    assert.equal(rows[0].password, "untouched-synthetic-hash");
    const constraints = await tx.$queryRawUnsafe<{ count: bigint }[]>(`SELECT count(*) FROM information_schema.table_constraints WHERE constraint_schema = '${schema}' AND constraint_type = 'FOREIGN KEY'`);
    assert.equal(Number(constraints[0].count), 3);
    throw rollback;
  }), error => error === rollback);
});
it("legacy backfill is dry-run by default, idempotent on reviewed records, and preserves passwords/profiles", async () => {
  const scenario = await courseScenario();
  const id = scenario.studentId;
  await prisma.user.create({ data: { id, firstName: "Synthetic", lastName: "Legacy", email: `${id}@stu.cu.edu.ng`, password: "untouched-synthetic-hash", role: "student" } });
  const beforeProfile = await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: id } });
  const directory = mkdtempSync(join(tmpdir(), "akadverse-institution-migration-"));
  const manifest = join(directory, "reviewed.json"); writeFileSync(manifest, JSON.stringify([id]));
  const execute = (apply: boolean) => spawnSync(process.execPath, ["--import", "tsx", "scripts/backfill-institutions.ts", `--manifest=${manifest}`, ...(apply ? ["--apply", "--confirm-legacy-workspace"] : [])], { cwd: process.cwd(), env: process.env, encoding: "utf8", timeout: 30000 });
  const dryRun = execute(false); assert.equal(dryRun.status, 0, dryRun.stderr);
  assert.equal(await prisma.institutionMembership.count({ where: { userId: id } }), 0);
  const oldWorkspace = await prisma.institution.findUnique({ where: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
  const covenant = await prisma.institution.findUnique({ where: { identityKey: "NG:covenant university" } });
  if (oldWorkspace && oldWorkspace.id !== covenant?.id) await prisma.institution.update({ where: { id: oldWorkspace.id }, data: { legacyWorkspaceKey: null } });
  try {
    for (let i = 0; i < 2; i++) { const result = execute(true); assert.equal(result.status, 0, result.stderr); }
    assert.equal(await prisma.institution.count({ where: { identityKey: "NG:covenant university" } }), 1);
    assert.equal(await prisma.institutionMembership.count({ where: { userId: id } }), 1);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { id } })).password, "untouched-synthetic-hash");
    assert.deepEqual(await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: id } }), beforeProfile);
  } finally {
    const current = await prisma.institution.findUnique({ where: { identityKey: "NG:covenant university" } });
    if (current && oldWorkspace?.id !== current.id) await prisma.institution.update({ where: { id: current.id }, data: { legacyWorkspaceKey: null } });
    if (oldWorkspace) await prisma.institution.update({ where: { id: oldWorkspace.id }, data: { legacyWorkspaceKey: LEGACY_WORKSPACE_KEY } });
  }
});
