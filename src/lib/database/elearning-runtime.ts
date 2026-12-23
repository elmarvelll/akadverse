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

const requireFromProjectRoot = createRequire(path.join(process.cwd(), "package.json"));

export const elearningRuntime = requireFromProjectRoot(
  /* turbopackIgnore: true */ "./src/generated/prisma-elearning",
) as typeof ElearningClient;

/** The E-Learning schema's models, from the generated client. */
export const elearningModels = () => elearningRuntime.Prisma.dmmf.datamodel.models;
