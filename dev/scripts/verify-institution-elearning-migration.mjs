// Disposable PostgreSQL only: no application env, host ports, or persistent data.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
const name = `akadverse-institution-flag-${process.pid}`;
function docker(args, input, allowFailure = false) {
  const r = spawnSync('docker', args, { input, encoding: 'utf8', timeout: 60000 });
  if (!allowFailure && r.status !== 0) throw Error(r.stderr || r.error?.message || 'Docker command failed');
  return r;
}
const sql = input => docker(['exec', '-i', name, 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-At'], input).stdout.trim();
try {
  docker(['run', '--pull=never', '--rm', '-d', '--name', name, '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', 'pgvector/pgvector:pg16']);
  let ready = false;
  for (let i = 0; i < 30; i++) {
    if (docker(['exec', name, 'pg_isready', '-U', 'postgres'], undefined, true).status === 0) { ready = true; break; }
    await setTimeout(500);
  }
  assert.ok(ready);
  sql(`CREATE TABLE "Institution" (id int PRIMARY KEY, "legacyWorkspaceKey" text UNIQUE, "isApproved" boolean DEFAULT false);
INSERT INTO "Institution" VALUES (1,'existing-academic-workspace',true),(2,NULL,true),(3,'different-marker',true),(4,NULL,false);`);
  sql(readFileSync(new URL('../../prisma/migrations/20261219130000_institution_elearning_flag/migration.sql', import.meta.url), 'utf8'));
  assert.equal(sql(`SELECT string_agg("elearningEnabled"::text,',' ORDER BY id) FROM "Institution";`), 'true,false,false,false');
  sql(`INSERT INTO "Institution" (id,"isApproved") VALUES (5,true);`);
  assert.equal(sql(`SELECT "elearningEnabled"::text FROM "Institution" WHERE id=5;`), 'false');
  sql(`UPDATE "Institution" SET "elearningEnabled"=true WHERE id=2; UPDATE "Institution" SET "elearningEnabled"=false WHERE id=1;`);
  assert.equal(sql(`SELECT string_agg("elearningEnabled"::text,',' ORDER BY id) FROM "Institution" WHERE id IN (1,2);`), 'false,true');
  assert.equal(sql(`SELECT count(*) FROM "Institution";`), '5');
  sql(readFileSync(new URL('../../prisma/migrations/20261219140000_remove_legacy_workspace_key/migration.sql', import.meta.url), 'utf8'));
  assert.equal(sql(`SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='Institution' AND column_name='legacyWorkspaceKey';`), '0');
  assert.equal(sql(`SELECT string_agg("elearningEnabled"::text,',' ORDER BY id) FROM "Institution";`), 'false,true,false,false,false');
  assert.equal(sql(`SELECT count(*) FROM "Institution";`), '5');
  console.log('Institution migrations passed: legacy key removed, feature flags and data preserved, defaults and independent switches verified.');
} finally { docker(['rm', '-f', name], undefined, true); }
