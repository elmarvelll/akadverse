import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

function check(code: string) {
  const script = `const assert = require('node:assert/strict');
    const { CORE_PRISMA_SCHEMA_HASH } = require('./src/generated/core-prisma-metadata');
    (async () => { ${code} })().catch(error => { console.error(error); process.exitCode = 1; });`;
  const result = spawnSync(process.execPath, ["--import", "tsx", "-e", script], {
    cwd: process.cwd(), env: { ...process.env, NODE_ENV: "development" },
    encoding: "utf8", timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

it("replaces a stale singleton and reloads an old constructor cached by Node", () => check(`
  const sdk = require('@prisma/client');
  let disposed = 0;
  const stale = { user: {}, $disconnect: async () => { disposed++; } };
  class OldClient { constructor() { throw new Error('The cached old constructor must not be used'); } }
  require.cache[require.resolve('@prisma/client')].exports = { ...sdk, PrismaClient: OldClient };
  Object.assign(globalThis, { prisma: stale, prismaSchemaHash: 'old-schema', prismaDatabaseUrl: process.env.DATABASE_URL });
  const { prisma, corePrismaMatchesCurrentEnvironment } = require('./src/lib/database/prisma');
  assert.notEqual(prisma, stale);
  assert.equal(disposed, 1);
  for (const name of ['institution', 'institutionRoleDomain', 'institutionMembership', 'accountState']) assert.equal(typeof prisma[name].findMany, 'function');
  assert.equal(globalThis.prisma, prisma);
  assert.equal(globalThis.prismaSchemaHash, CORE_PRISMA_SCHEMA_HASH);
  assert.equal(corePrismaMatchesCurrentEnvironment(), true);
  await prisma.$disconnect();
`));

it("replaces a client missing delegates even when its cached schema marker matches", () => check(`
  let disposed = 0;
  const stale = { user: {}, $disconnect: async () => { disposed++; } };
  Object.assign(globalThis, { prisma: stale, prismaSchemaHash: CORE_PRISMA_SCHEMA_HASH, prismaDatabaseUrl: process.env.DATABASE_URL });
  const { prisma } = require('./src/lib/database/prisma');
  assert.notEqual(prisma, stale); assert.equal(disposed, 1);
  assert.equal(typeof prisma.institution.findMany, 'function');
  await prisma.$disconnect();
`));

it("reuses a compatible client rather than creating another connection pool", () => check(`
  const { PrismaClient } = require('@prisma/client');
  const cached = new PrismaClient();
  Object.assign(globalThis, { prisma: cached, prismaSchemaHash: CORE_PRISMA_SCHEMA_HASH, prismaDatabaseUrl: process.env.DATABASE_URL });
  const { prisma, corePrismaMatchesCurrentEnvironment } = require('./src/lib/database/prisma');
  assert.equal(prisma, cached); assert.equal(corePrismaMatchesCurrentEnvironment(), true);
  await prisma.$disconnect();
`));

it("refreshes a complete client when its generated schema changes", () => check(`
  const { PrismaClient } = require('@prisma/client');
  const cached = new PrismaClient();
  Object.assign(globalThis, { prisma: cached, prismaSchemaHash: 'previous-schema', prismaDatabaseUrl: process.env.DATABASE_URL });
  const { prisma } = require('./src/lib/database/prisma');
  assert.notEqual(prisma, cached);
  assert.equal(typeof prisma.institution.findMany, 'function');
  await prisma.$disconnect();
`));

it("recreates the pool for a changed URL and detects later environment changes", () => check(`
  const { PrismaClient } = require('@prisma/client');
  const cached = new PrismaClient();
  Object.assign(globalThis, { prisma: cached, prismaSchemaHash: CORE_PRISMA_SCHEMA_HASH, prismaDatabaseUrl: process.env.DATABASE_URL });
  process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5433/different_test_database';
  const { prisma, corePrismaMatchesCurrentEnvironment } = require('./src/lib/database/prisma');
  assert.notEqual(prisma, cached); assert.equal(corePrismaMatchesCurrentEnvironment(), true);
  process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5433/another_test_database';
  assert.equal(corePrismaMatchesCurrentEnvironment(), false);
  await prisma.$disconnect();
`));
