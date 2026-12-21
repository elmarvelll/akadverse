// Rehearse only in a fresh disposable PostgreSQL container; no application env
// files, database URLs, host ports, or persistent volumes are used.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';

const name = `akadverse-role-migration-${process.pid}`;
const migration = readFileSync(new URL('../../prisma/migrations/20261219120000_academic_roles_only/migration.sql', import.meta.url), 'utf8');
function docker(args, input, allowFailure = false) {
  const result = spawnSync('docker', args, { input, encoding: 'utf8', timeout: 60000 });
  if (!allowFailure && result.status !== 0) throw new Error(result.stderr || result.error?.message || 'Docker command failed');
  return result;
}
const sql = (input, allowFailure = false) => docker(['exec', '-i', name, 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-At'], input, allowFailure);
const fixture = `
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
CREATE TYPE "Role" AS ENUM ('student','faculty','admin','super_admin','hod','dapu','dean','vc');
CREATE TABLE "User" (id int PRIMARY KEY, role "Role" NOT NULL DEFAULT 'student', "isAdmin" boolean NOT NULL DEFAULT false);
CREATE TABLE "PendingSignup" (id int PRIMARY KEY, role "Role" NOT NULL DEFAULT 'student');
CREATE TABLE "InstitutionMembership" (id int PRIMARY KEY, "requestedRole" "Role" NOT NULL);
CREATE TABLE "InstitutionRoleDomain" (id int PRIMARY KEY, role "Role" NOT NULL, domain text NOT NULL, UNIQUE(role, domain));
INSERT INTO "User" VALUES (1,'super_admin',true),(2,'super_admin',false),(3,'faculty',true),(4,'hod',false),(5,'dapu',true);
INSERT INTO "PendingSignup" VALUES (1,'super_admin');
INSERT INTO "InstitutionMembership" VALUES (1,'super_admin');
INSERT INTO "InstitutionRoleDomain" VALUES (1,'student','example.test');
`;
try {
  docker(['run', '--pull=never', '--rm', '-d', '--name', name, '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', 'pgvector/pgvector:pg16']);
  let ready = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    if (docker(['exec', name, 'pg_isready', '-U', 'postgres'], undefined, true).status === 0) { ready = true; break; }
    await setTimeout(500);
  }
  assert.ok(ready, 'Disposable PostgreSQL must become ready');
  sql(fixture);
  sql(migration);
  assert.equal(sql(`SELECT string_agg(role::text || ':' || "isAdmin"::text, ',' ORDER BY id) FROM "User";`).stdout.trim(), 'student:true,student:false,faculty:true,hod:false,dapu:true');
  assert.equal(sql(`SELECT role::text FROM "PendingSignup"; SELECT "requestedRole"::text FROM "InstitutionMembership";`).stdout.trim(), 'student\nstudent');
  assert.equal(sql(`SELECT enum_range(NULL::"Role")::text;`).stdout.trim(), '{student,faculty,hod,dapu}');
  sql(`INSERT INTO "User" (id) VALUES (6); INSERT INTO "PendingSignup" (id) VALUES (2);`);
  assert.equal(sql(`SELECT role::text FROM "User" WHERE id=6; SELECT role::text FROM "PendingSignup" WHERE id=2;`).stdout.trim(), 'student\nstudent');
  assert.notEqual(sql(`INSERT INTO "User" (id,role) VALUES (7,'super_admin');`, true).status, 0);
  for (const invalid of [
    `INSERT INTO "User" VALUES (7,'dean',false);`,
    `INSERT INTO "InstitutionRoleDomain" VALUES (2,'super_admin','other.test');`,
  ]) {
    sql(fixture + invalid);
    const result = sql(migration, true);
    assert.notEqual(result.status, 0, 'Unsupported legacy records must abort');
    assert.match(result.stderr, /Review unsupported academic roles/);
    assert.equal(sql(`SELECT role::text || ':' || "isAdmin"::text FROM "User" WHERE id=1;`).stdout.trim(), 'super_admin:true', 'Aborted migration must roll back conversion');
    assert.match(sql(`SELECT enum_range(NULL::"Role")::text;`).stdout, /super_admin/, 'Aborted migration must preserve old enum');
  }
  console.log('Role migration rehearsal passed: conversion, flags, defaults, enum removal, and atomic rollback.');
} finally {
  docker(['rm', '-f', name], undefined, true);
}
