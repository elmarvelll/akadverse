// src/services/e-learning/tenancy/__tests__/write-sources.test.ts
//
// Phase 2 step 3: the writes the ownership guard can't see. The guard wraps every Prisma call on the E-Learning
// client, so a save can only miss its school by going around it: raw SQL, the unguarded base client, or the Core
// BuddyListing model (Core isn't wrapped). These checks read the source and fail when a new write goes around it
// without setting the school.

import { it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { buildElearningModels } from "@/services/e-learning/tenancy/ownership-model";

const root = process.cwd();

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return ["generated", "__tests__", "node_modules"].includes(entry.name) ? [] : sourceFiles(path);
    return /\.(ts|tsx|mts|mjs)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const files = sourceFiles(join(root, "src")).map((path) => ({ path: relative(root, path), text: readFileSync(path, "utf8") }));

it("every raw INSERT into an owned E-Learning table sets institutionId", () => {
  const owned = new Set(buildElearningModels().map((spec) => spec.table));
  const inserts: string[] = [];
  for (const file of files) {
    for (const match of file.text.matchAll(/INSERT\s+INTO\s+"?(\w+)"?\s*\(([^)]*)\)/gi)) {
      if (!owned.has(match[1])) continue;
      inserts.push(`${file.path}: ${match[1]}`);
      assert.match(match[2], /"institutionId"/, `${file.path} inserts into ${match[1]} without "institutionId"`);
    }
    // An INSERT whose columns aren't listed can't be checked: always name them.
    for (const match of file.text.matchAll(/INSERT\s+INTO\s+"?(\w+)"?\s+(?:VALUES|SELECT)/gi)) {
      assert.ok(!owned.has(match[1]), `${file.path} inserts into ${match[1]} without naming its columns`);
    }
  }
  // The one known raw insert is still found, so the pattern above still matches real code.
  assert.ok(inserts.some((line) => line.includes("RevisionQuestionEmbedding")), "the embedding insert should be checked");
});

it("only the database setup touches the E-Learning client without the ownership guard", () => {
  const allowed = new Set(["src/lib/database/elearning.ts", "src/services/e-learning/tenancy/database.ts"]);
  for (const file of files) {
    if (allowed.has(file.path)) continue;
    assert.doesNotMatch(file.text, /\belearningBaseClient\b/, `${file.path} uses the unguarded E-Learning client`);
    assert.doesNotMatch(file.text, /\belearningRuntime\.PrismaClient\b|new\s+elearningRuntime\b/, `${file.path} builds its own E-Learning client`);
  }
  for (const file of files.filter((f) => /prisma-elearning["']/.test(f.text))) {
    // Types and enums only: a value import of PrismaClient would make an unguarded client.
    assert.doesNotMatch(file.text, /import\s*\{[^}]*\bPrismaClient\b[^}]*\}\s*from\s*["'][^"']*prisma-elearning["']/,
      `${file.path} imports the E-Learning PrismaClient as a value`);
  }
});

it("Buddy listings are created only by the Buddy service, with the creator's school", () => {
  const writes = files.filter((file) => /buddyListing\.(create|createMany|createManyAndReturn|upsert)\s*\(/.test(file.text));
  assert.deepEqual(writes.map((file) => file.path), ["src/services/productivity-layer/buddy-system/service.ts"]);
  const calls = [...writes[0].text.matchAll(/buddyListing\.(?:create|createMany|createManyAndReturn|upsert)\s*\(\s*\{([\s\S]*?)\}\s*\)\s*;/g)];
  assert.equal(calls.length, [...writes[0].text.matchAll(/buddyListing\.(?:create|createMany|createManyAndReturn|upsert)\s*\(/g)].length, "every Buddy listing write should be checked");
  for (const call of calls) {
    assert.match(call[1], /institutionId:\s*membership\.institutionId/, "a Buddy listing must take its creator's verified school");
  }
  for (const file of files) {
    assert.doesNotMatch(file.text, /buddyListings\s*:\s*\{\s*(create|createMany|connectOrCreate|upsert)\b/, `${file.path} creates a Buddy listing through a relation`);
  }
});

it("queue workers use the global client only for their own queue tables", () => {
  const access = JSON.parse(readFileSync(join(root, "scripts/architecture/elearning-access.json"), "utf8")) as { queueFiles: Record<string, string[]> };
  for (const [path, queues] of Object.entries(access.queueFiles)) {
    const text = readFileSync(join(root, path), "utf8");
    const used = [...text.matchAll(/\belearningDb\.(\$?\w+)/g)].map((m) => m[1]);
    assert.ok(used.length > 0, `${path} is listed as a queue file but doesn't use the global client`);
    for (const model of used) assert.ok(queues.includes(model), `${path} uses elearningDb.${model}; only ${queues.join(", ")} may be global there`);
  }
});

it("only the Productivity timetable reads a school from a user ID (academicScopeForUser)", () => {
  const users = files.filter((file) => /\bacademicScopeForUser\b/.test(file.text)).map((file) => file.path).sort();
  assert.deepEqual(users, ["src/services/e-learning/tenancy/context.ts", "src/services/productivity-layer/academics.ts"]);
});
