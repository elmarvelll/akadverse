// scripts/backfills/services/e-learning/ownership-undo-file.ts
//
// The undo file `npm run elearning:ownership -- --apply` saves: every ID it filled, per model and
// school. Kept apart from the database code, so the command can read it and check the host before
// any database client loads.

import { readFileSync } from "node:fs";
import type { Group } from "@/services/e-learning/tenancy/ownership-model";

export interface UndoEntry { model: string; institutionId: string; keys: string[][] }
export interface UndoFile {
  kind: "akadverse-ownership-undo";
  version: 1;
  database: "core" | "elearning";
  host: string;
  createdAt: string;
  groups: Group[];
  entries: UndoEntry[];
}

export function readUndoFile(file: string): UndoFile {
  if (file.endsWith(".pending")) throw new Error("That undo file is from an apply that never committed. Nothing to undo.");
  const data = JSON.parse(readFileSync(file, "utf8")) as UndoFile;
  if (data?.kind !== "akadverse-ownership-undo" || data.version !== 1 || !["core", "elearning"].includes(data.database) || !Array.isArray(data.entries)) {
    throw new Error("That isn't an ownership undo file.");
  }
  for (const entry of data.entries) {
    if (typeof entry.model !== "string" || typeof entry.institutionId !== "string" || !Array.isArray(entry.keys) || entry.keys.some((k) => !Array.isArray(k) || k.some((v) => typeof v !== "string"))) {
      throw new Error("That undo file is damaged.");
    }
  }
  return data;
}
