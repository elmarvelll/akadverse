import { databasePoolOptions } from "@/lib/database/runtime-url";
// src/lib/database/elearning.ts
//
// E-Learning Prisma Client singleton — the ONLY place E-Learning code
// should import a PrismaClient from. Backed by ELEARNING_DATABASE_URL, a
// separate Postgres database from the Marketplace one (src/lib/database/prisma.ts /
// DATABASE_URL) — see prisma/elearning/schema.prisma's header comment for
// why.
//
// Deliberately loads "@/generated/prisma-elearning" (the custom generator
// output configured in that schema), not "@prisma/client" — the latter is
// the Marketplace client. Mixing the two up would silently point E-Learning
// queries at the wrong database's generated types.
//
// The generated library is loaded in elearning-runtime.ts, for this reason:
//
// WHY IT'S LOADED WITH A NATIVE require INSTEAD OF A STATIC import: the
// Marketplace client lives in node_modules, so Next treats it as a server
// external (`@prisma/client` is on Next's built-in serverExternalPackages
// list) and Node loads it at runtime. This client's output is under src/, so
// a static import made Turbopack BUNDLE it — and statically analysing the
// generated index.js/runtime (their `path.join(process.cwd(), <dynamic>)`
// engine lookup and dotenv's `fs.existsSync(<dynamic>)`) traced the whole
// repository into every function that touched E-Learning. Loading it
// natively here gives it the same treatment as the Marketplace client: it
// runs from its real directory, and the files it needs at runtime are
// traced explicitly via next.config.ts's outputFileTracingIncludes (keep
// that list in sync if this path changes). The path is resolved from
// process.cwd() — the project root under `next build`/`next start`, on
// Vercel, and for the `tsx` scripts run via npm — which is the same
// assumption the generated client itself already makes when bundled.
// Only types come from a static import, so every caller's types are
// unchanged.
//
// Same hot-reload-safe singleton pattern as src/lib/database/prisma.ts: stash the
// instance on globalThis outside production so Next.js dev's module
// reloads reuse one client/connection pool instead of leaking a new one on
// every save.

import { elearningRuntimeUrl } from "@/lib/database/elearning-url";
import { elearningRuntime } from "@/lib/database/elearning-runtime";
import type * as ElearningClient from "@/generated/prisma-elearning";
import { ELEARNING_PRISMA_SCHEMA_HASH } from "@/generated/elearning-prisma-metadata";
import { ownershipGuard } from "@/services/e-learning/tenancy/ownership-guard";

const { PrismaClient } = elearningRuntime;

const globalForElearningPrisma = globalThis as unknown as {
  elearningPrisma: ElearningClient.PrismaClient | undefined;
  elearningPrismaUrl: string | undefined;
  elearningPrismaSchemaHash?: string;
};

const databaseUrl = elearningRuntimeUrl(process.env.ELEARNING_DATABASE_URL, databasePoolOptions());
const cachedClient = globalForElearningPrisma.elearningPrisma;
const reuseClient = cachedClient && globalForElearningPrisma.elearningPrismaUrl === databaseUrl
  && globalForElearningPrisma.elearningPrismaSchemaHash === ELEARNING_PRISMA_SCHEMA_HASH;

// Next reloads .env during development, but globalThis survives module reloads.
// Recreate the pool when its connection configuration or generated schema changes.
if (cachedClient && !reuseClient) {
  void cachedClient.$disconnect().catch(() => {});
}

/**
 * The plain client, with no ownership guard. Only src/services/e-learning/tenancy builds on it,
 * so it can add the school scope before the guard (extensions run in the order they're added).
 */
export const elearningBaseClient = reuseClient
  ? cachedClient
  : new PrismaClient({ datasourceUrl: databaseUrl });

/** Verified memberships only: the school a user's records belong to. */
export async function verifiedMemberships(userIds: string[]) {
  const { prisma } = await import("@/lib/database/prisma");
  const rows = await prisma.institutionMembership.findMany({ where: { userId: { in: userIds }, emailVerifiedAt: { not: null } }, select: { userId: true, institutionId: true } });
  return new Map(rows.map((row) => [row.userId, row.institutionId]));
}

/**
 * Every write through this client gives each new academic or AI record its school, and refuses
 * one that would cross schools or have none (ownership-guard.ts). Same type as the plain client:
 * the guard only changes what a write does, not its API.
 */
export const elearningDb = elearningBaseClient.$extends(
  ownershipGuard(elearningBaseClient, verifiedMemberships),
) as unknown as ElearningClient.PrismaClient;

if (process.env.NODE_ENV !== "production") {
  globalForElearningPrisma.elearningPrisma = elearningBaseClient;
  globalForElearningPrisma.elearningPrismaUrl = databaseUrl;
  globalForElearningPrisma.elearningPrismaSchemaHash = ELEARNING_PRISMA_SCHEMA_HASH;
}
