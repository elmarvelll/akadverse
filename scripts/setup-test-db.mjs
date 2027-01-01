// scripts/setup-test-db.mjs  (npm run test:db:setup)
//
// Prepares the tests' own throwaway databases (see test-database.mjs — never the app's database in .env):
//   1. creates them on the local Postgres if they don't exist yet;
//   2. empties them, so every test run starts clean and fake test data never piles up;
//   3. applies the Core migrations and the E-Learning schema (never creates new migrations).
// Requires the local Postgres (npm run db:local:up, or the Homebrew postgresql@18 service on port 5433).

import { spawnSync } from "node:child_process";
import { databaseName, testDatabaseUrls } from "../tests/helpers/test-database.mjs";

let urls;
try {
  urls = testDatabaseUrls();
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exit(1);
}
const { url, elearningUrl } = urls;
const ELEARNING_SCHEMA = "prisma/elearning/schema.prisma";

function prisma(args, { env = {}, input, allowError } = {}) {
  const result = spawnSync("npx", ["prisma", ...args], {
    input,
    encoding: "utf8",
    stdio: [input === undefined ? "inherit" : "pipe", "pipe", "pipe"],
    shell: process.platform === "win32",
    env: { ...process.env, ...env },
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  if (result.status !== 0 && !(allowError && allowError(output))) {
    process.stdout.write(output);
    process.exit(result.status ?? 1);
  }
  return output;
}

// Run SQL against a database by URL.
const sql = (databaseUrl, statement, allowError) => prisma(["db", "execute", "--url", databaseUrl, "--stdin"], { input: statement, allowError });

for (const databaseUrl of [url, elearningUrl]) {
  const name = databaseName(databaseUrl);
  const server = new URL(databaseUrl);
  server.pathname = "/postgres";
  // Use the pristine template so local OS collation upgrades do not block test setup.
  sql(server.toString(), `CREATE DATABASE "${name.replaceAll('"', '""')}" TEMPLATE template0`, (output) => output.includes("already exists"));
  console.log(`▶ Emptying test database "${name}"…`);
  sql(databaseUrl, "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
}

console.log("▶ Applying Core migrations…");
process.stdout.write(prisma(["migrate", "deploy"], { env: { DATABASE_URL: url, DIRECT_URL: url } }).split("\n").filter((line) => !/^\s*(└─|migration\.sql)/.test(line)).join("\n"));

// E-Learning lives in its own database with its own schema, deployed with `db push` + constraints.sql (it has no
// migrations folder) — same as scripts/local/local-db.mjs does for local development.
console.log("▶ Applying the E-Learning schema…");
const elearningEnv = { env: { ELEARNING_DATABASE_URL: elearningUrl, ELEARNING_DIRECT_URL: elearningUrl } };
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/extensions.sql"], elearningEnv);
// The schema's academic "institutionId" defaults call a function this patch creates (tables come with push).
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_academic_owner_required.sql"], elearningEnv);
// AI records too (step 17), for their "institutionId" defaults; it refuses while any has no school.
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_ai_owner_required.sql"], elearningEnv);
// Several advisers per level (phase 6): swaps the adviser unique index first, so push has nothing to add.
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_several_advisers.sql"], elearningEnv);
prisma(["db", "push", "--skip-generate", `--schema=${ELEARNING_SCHEMA}`], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/constraints.sql"], elearningEnv);
// Ownership constraints include mapped columns and compound tenant relationships.
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261213_academic_ownership.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261223_per_school_keys.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_academic_owner_required.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_per_school_codes.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_revision_per_school.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_ai_owner_required.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_drop_duplicate_indexes.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_several_advisers.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_programme_years_and_merges.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_people_lists.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_academic_policies.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_curriculum_management.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261227_course_programme.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261228_academic_administration.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261228_academic_operations.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_dapu_imports.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_plain_timetable_venues.sql"], elearningEnv);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_remove_optional_teaching_days.sql"], elearningEnv);

console.log(`\n✔ Test databases ready: ${databaseName(url)}, ${databaseName(elearningUrl)}. Next: npm test`);

prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20270101_student_lecturer_operations.sql"], elearningEnv);
