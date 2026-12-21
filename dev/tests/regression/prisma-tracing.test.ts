import { it } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../../../next.config";

it("includes the native academic Prisma runtime through filesystem paths", () => {
  const files = nextConfig.outputFileTracingIncludes?.["/*"] ?? [];
  for (const required of [
    "./src/generated/prisma-elearning/package.json",
    "./src/generated/prisma-elearning/index.js",
    "./src/generated/prisma-elearning/runtime/library.js",
    "./src/generated/prisma-elearning/schema.prisma",
    "./src/generated/prisma-elearning/libquery_engine-*",
  ]) assert.ok(files.includes(required), `Native client tracing must include ${required}`);
  assert.equal(files.some(file => file.startsWith("@/")), false, "File tracing does not resolve TypeScript aliases");
});
