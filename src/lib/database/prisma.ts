import { runtimeDatabaseUrl, databasePoolOptions } from "@/lib/database/runtime-url";
// src/lib/database/prisma.ts
//
// Prisma Client singleton.
//
// Why this exists: in Next.js dev mode, files are hot-reloaded on every save.
// If we did `export const prisma = new PrismaClient()` directly, every reload
// would create a brand new PrismaClient (and a brand new pool of DB
// connections) without closing the old ones, eventually exhausting PostgreSQL's
// max_connections. To avoid that, we stash a single instance on the Node.js
// global object and reuse it across reloads. In production this file is only
// evaluated once anyway, so the global stashing is a no-op there.

import { PrismaClient } from "@prisma/client";
import { createRequire } from "node:module";
import path from "node:path";
import { CORE_PRISMA_SCHEMA_HASH, CORE_PRISMA_DELEGATES } from "@/generated/core-prisma-metadata";

// Extend the NodeJS global type so TypeScript knows about our custom
// `prismaGlobal` property (globalThis is otherwise untyped for this).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaDatabaseUrl?: string;
  prismaSchemaHash?: string;
};

function hasCurrentDelegates(client: PrismaClient) {
  return CORE_PRISMA_DELEGATES.every(delegate => {
    const model = Reflect.get(client, delegate);
    return model && typeof model.findMany === "function";
  });
}

function reloadGeneratedConstructor(): typeof PrismaClient {
  const requireFromRoot = createRequire(path.join(process.cwd(), "package.json"));
  // Regeneration changes these files on disk but Node can still retain the old
  // constructor's embedded datamodel. Reload only Prisma's generated entrypoints,
  // preserving its engine/runtime modules and all unrelated application modules.
  for (const entry of [".prisma/client/index", ".prisma/client/default", "@prisma/client"]) {
    delete requireFromRoot.cache[requireFromRoot.resolve(entry)];
  }
  return (requireFromRoot(/* turbopackIgnore: true */ "@prisma/client") as typeof import("@prisma/client")).PrismaClient;
}

// Retain the connection target associated with a cached development client.
// Auth's development-only writer must not mistake a hot-reloaded env URL for
// the target of an older singleton. Unknown old instances require a restart.
const runtimeUrl = runtimeDatabaseUrl(process.env.DATABASE_URL, databasePoolOptions());
const cachedPrisma = globalForPrisma.prisma;
const cachedSchemaMatches = !!cachedPrisma && globalForPrisma.prismaSchemaHash === CORE_PRISMA_SCHEMA_HASH && hasCurrentDelegates(cachedPrisma);
const reuseCached = cachedSchemaMatches && globalForPrisma.prismaDatabaseUrl === runtimeUrl;
const prismaDatabaseUrl = reuseCached ? globalForPrisma.prismaDatabaseUrl : runtimeUrl;
export function corePrismaMatchesCurrentEnvironment() {
  return !!prismaDatabaseUrl && prismaDatabaseUrl === runtimeDatabaseUrl(process.env.DATABASE_URL, databasePoolOptions());
}

if (cachedPrisma && !reuseCached) void cachedPrisma.$disconnect().catch(() => {});
const CurrentPrismaClient = cachedPrisma && !cachedSchemaMatches ? reloadGeneratedConstructor() : PrismaClient;

// Reuse a pool only when its schema and model delegates still match the client
// generated on disk. Otherwise an old singleton can lack prisma.institution.
export const prisma =
  (reuseCached ? cachedPrisma! : undefined) ??
  new CurrentPrismaClient(
    { datasourceUrl: runtimeUrl }
  );

if (!hasCurrentDelegates(prisma)) {
  throw new Error("Generated Prisma client is out of date. Run npm run db:core:generate and restart the development server.");
}

// Only cache the instance on `global` outside of production, since in
// production the module is loaded once per server process anyway.
if (process.env.NODE_ENV !== "production") {
  if (!reuseCached) globalForPrisma.prismaDatabaseUrl = prismaDatabaseUrl;
  globalForPrisma.prismaSchemaHash = CORE_PRISMA_SCHEMA_HASH;
  globalForPrisma.prisma = prisma;
}
