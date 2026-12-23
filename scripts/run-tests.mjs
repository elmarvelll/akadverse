// Runs the unit and database tests: the __tests__ folders in src/, plus scripts/ and tests/.
//
//   node scripts/run-tests.mjs                 every *.test.ts(x), including database tests
//   node scripts/run-tests.mjs unit            only tests that need no database
//   node scripts/run-tests.mjs db              only *.db.test.ts(x), which need the test database
//   node scripts/run-tests.mjs all src/services/marketplace src/features/marketplace
//                                              only tests under the given folders
//
// Database tests use the local test database (see docs/testing.md); run
// `npm run test:db:setup` first.
import { globSync } from "node:fs";
import { spawnSync } from "node:child_process";

const [mode = "all", ...folders] = process.argv.slice(2);
if (!["all", "unit", "db"].includes(mode)) {
  console.error(`Unknown mode "${mode}". Use: all | unit | db`);
  process.exit(2);
}

const patterns = ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.ts", "tests/**/*.test.ts"];
const isDbTest = (file) => /\.db\.test\.tsx?$/.test(file);

let files = [...new Set(patterns.flatMap((pattern) => globSync(pattern, { exclude: (name) => name === "node_modules" })))]
  .filter((file) => mode === "all" || (mode === "db" ? isDbTest(file) : !isDbTest(file)))
  .filter((file) => folders.length === 0 || folders.some((folder) => file === folder || file.startsWith(folder.replace(/\/?$/, "/"))))
  .sort();

if (files.length === 0) {
  console.error("No test files matched.");
  process.exit(1);
}

// `node --test` treats every argument as a glob, so route folders such as [sessionId] would match
// nothing and their tests would be skipped silently. Escape brackets as character classes.
const asLiteralGlob = (file) => file.replace(/[[\]]/g, (bracket) => (bracket === "[" ? "[[]" : "[]]"));

const result = spawnSync(
  process.execPath,
  ["--import", "tsx", "--experimental-test-module-mocks", "--test", "--test-concurrency=1", ...files.map(asLiteralGlob)],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
