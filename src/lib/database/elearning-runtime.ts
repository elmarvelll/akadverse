// src/lib/database/elearning-runtime.ts
//
// Loads the generated E-Learning Prisma library once, natively, without creating a client.
// src/lib/database/elearning.ts explains why it's a native require and not a static import
// (Turbopack would otherwise bundle the generated runtime). Shared by the client singleton
// and by code that only needs the schema (the ownership map), so reading the schema never
// opens a database connection.

import { createRequire } from "node:module";
import path from "node:path";
import type * as ElearningClient from "@/generated/prisma-elearning";
import { ELEARNING_PRISMA_SCHEMA_HASH } from "@/generated/elearning-prisma-metadata";

const requireFromProjectRoot = createRequire(path.join(process.cwd(), "package.json"));

const runtimeState = globalThis as unknown as { elearningRuntimeSchemaHash?: string };
if (runtimeState.elearningRuntimeSchemaHash !== ELEARNING_PRISMA_SCHEMA_HASH) {
  // Regeneration changes the embedded datamodel but Node's native require cache
  // survives a Next development reload. Keep the engine/runtime cache intact.
  for (const entry of ["./src/generated/prisma-elearning/index.js"]) {
    delete requireFromProjectRoot.cache[requireFromProjectRoot.resolve(entry)];
  }
  runtimeState.elearningRuntimeSchemaHash = ELEARNING_PRISMA_SCHEMA_HASH;
}

export const elearningRuntime = requireFromProjectRoot(
  /* turbopackIgnore: true */ "./src/generated/prisma-elearning",
) as typeof ElearningClient;

/** The E-Learning schema's models, from the generated client. */
export const elearningModels = () => elearningRuntime.Prisma.dmmf.datamodel.models;
