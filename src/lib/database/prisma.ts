// src/lib/database/prisma.ts
//
// Prisma Client singleton.
//
// Why this exists: in Next.js dev mode, files are hot-reloaded on every save.
// If we did `export const prisma = new PrismaClient()` directly, every reload
// would create a brand new PrismaClient (and a brand new pool of DB
// connections) without closing the old ones, eventually exhausting MySQL's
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
const cachedPrisma = globalForPrisma.prisma;
const reuseCached = !!cachedPrisma && globalForPrisma.prismaSchemaHash === CORE_PRISMA_SCHEMA_HASH && hasCurrentDelegates(cachedPrisma);
const prismaDatabaseUrl = reuseCached ? globalForPrisma.prismaDatabaseUrl : process.env.DATABASE_URL;
export function corePrismaMatchesCurrentEnvironment() {
  return !!prismaDatabaseUrl && prismaDatabaseUrl === process.env.DATABASE_URL;
}

if (cachedPrisma && !reuseCached) void cachedPrisma.$disconnect().catch(() => {});
const CurrentPrismaClient = cachedPrisma && !reuseCached ? reloadGeneratedConstructor() : PrismaClient;

// Reuse a pool only when its schema and model delegates still match the client
// generated on disk. Otherwise an old singleton can lack prisma.institution.
export const prisma =
  (reuseCached ? cachedPrisma! : undefined) ??
  new CurrentPrismaClient(
    // Temporary diagnostic, gated behind an env var so it's zero-cost by
    // default: with DB_TIMING_DEBUG=1, logs each query's engine-reported
    // execution duration (e.duration) — time actually spent running
    // against Postgres, which is distinct from and excludes time spent
    // queueing for a free connection out of DATABASE_URL's
    // connection_limit pool. Compare this against the wall-clock timing
    // logged around a specific await (e.g.
    // src/app/api/marketplace/notifications/stream/route.ts's poll) to
    // see how much of any slow request was pool contention versus the
    // query itself. Safe to remove once pool sizing is confirmed correct
    // — see documentation/features/marketplace/decisions/notification-poll-connection-safety.md.
    process.env.DB_TIMING_DEBUG === "1" ? { log: [{ emit: "event", level: "query" }] } : undefined
  );

if (!hasCurrentDelegates(prisma)) {
  throw new Error("Generated Prisma client is out of date. Run npm run db:core:generate and restart the development server.");
}

if (process.env.DB_TIMING_DEBUG === "1" && !reuseCached) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (prisma as any).$on("query", (e: { query: string; duration: number }) => {
    console.log(`[db-timing] ${e.duration}ms :: ${e.query.slice(0, 120)}`);
  });
}

// Only cache the instance on `global` outside of production, since in
// production the module is loaded once per server process anyway.
if (process.env.NODE_ENV !== "production") {
  if (!reuseCached) globalForPrisma.prismaDatabaseUrl = prismaDatabaseUrl;
  globalForPrisma.prismaSchemaHash = CORE_PRISMA_SCHEMA_HASH;
  globalForPrisma.prisma = prisma;
}
