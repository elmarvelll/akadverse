import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { readFileSync } from "node:fs";

// Phase 2: who may use the E-Learning database without a school's scope (scripts/architecture/elearning-access.json).
const elearningAccess = JSON.parse(readFileSync(new URL("./scripts/architecture/elearning-access.json", import.meta.url), "utf8"));
const unscopedClient = [
  { name: "@/lib/database/elearning", allowTypeImports: true, message: "Use requireAcademicContext() and ctx.db (src/services/e-learning/tenancy/context.ts): it only sees the user's school." },
  { name: "@/generated/prisma-elearning", allowTypeImports: true, message: "Import types only. Use requireAcademicContext() and ctx.db for queries." },
];
// The same two modules reached by a relative path.
const unscopedPatterns = [{ regex: "^\\.{1,2}/(.*/)?(lib/database/elearning|generated/prisma-elearning)$", allowTypeImports: true, message: "Use requireAcademicContext() and ctx.db for queries." }];
// File lists are globs: escape the brackets of route folders such as [courseId].
const literal = (files) => files.map((file) => file.replace(/[[\]]/g, "\\$&"));
const systemClient = { name: "@/services/e-learning/tenancy/database", importNames: ["systemAcademicDatabase", "scopeAcademicDatabase"],
  message: "Request code uses requireAcademicContext(). systemAcademicDatabase is only for the cron, webhook and replay files in scripts/architecture/elearning-access.json." };
const elearningExempt = ["src/lib/database/**", "src/services/e-learning/tenancy/**", "src/**/__tests__/**", "src/**/*.test.ts", "src/**/*.test.tsx", ...literal(elearningAccess.notYetScoped),
  // Reviewed queue workers: claim jobs on the global client (only the queue tables listed for them, checked by
  // write-sources.test.ts), then run each job on its school's client.
  ...literal(Object.keys(elearningAccess.queueFiles))];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    // Tests may fake a component with a native <select>; the rule is for shipped UI.
    ignores: ["src/**/*.test.tsx"],
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "JSXOpeningElement[name.name='select']",
        message: "Use <Dropdown> from @/components/dropdown instead of the browser's <select>.",
      }],
    },
  },
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    ignores: [...elearningExempt, ...literal(elearningAccess.systemClientFiles)],
    rules: { "no-restricted-imports": ["error", { paths: [...unscopedClient, systemClient], patterns: unscopedPatterns }] },
  },
  {
    files: literal(elearningAccess.systemClientFiles),
    ignores: elearningExempt,
    rules: { "no-restricted-imports": ["error", { paths: unscopedClient, patterns: unscopedPatterns }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Checkpoints are historical copies.
    "checkpoints/**",
    ".local/**",
    ".local-development/**",
    "akadverse-productivity-ai/.venv/**",
    // Prisma-generated clients (src/generated is git-ignored and rebuilt by `prisma generate`) — not our code.
    "src/generated/**",
  ]),
]);

export default eslintConfig;
