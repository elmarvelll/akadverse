// scripts/local/local-db.mjs
//
// Creates / resets the schema of BOTH local databases. Refuses to run unless every database URL in .env is local
// (see local-guard.mjs).
//
//   node scripts/local/local-db.mjs setup   (npm run db:local:setup)
//     Core:       prisma migrate deploy       — applies prisma/migrations (never creates new ones)
//     E-Learning: prisma db push + constraints.sql  — this schema has no migrations folder; this is how it's deployed
//
//   node scripts/local/local-db.mjs reset   (npm run db:local:reset)
//     Drops ALL data in both local databases, then does the same as `setup`.

import { spawnSync } from "node:child_process";
import { assertLocalDatabases, loadDotEnv } from "./local-guard.mjs";

const ELEARNING_SCHEMA = "prisma/elearning/schema.prisma";
const command = process.argv[2];

if (command !== "setup" && command !== "reset") {
  console.error("Usage: node scripts/local/local-db.mjs <setup|reset>");
  process.exit(1);
}

loadDotEnv();
assertLocalDatabases();

if (command === "reset") {
  console.log("\n▶ Resetting the LOCAL Core database (all data is deleted)…");
  prisma(["migrate", "reset", "--force", "--skip-seed", "--skip-generate"]);
  console.log("\n▶ Resetting the LOCAL E-Learning database (all data is deleted)…");
  // Prisma force-reset removes pgvector before trying to create vector columns.
  // Reset first, reinstall extensions, then push; assertLocalDatabases above is mandatory.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--stdin"], "DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/extensions.sql"]);
  // The schema's academic "institutionId" defaults call a function this patch creates (tables come later).
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_academic_owner_required.sql"]);
  // AI records too (step 17), for their "institutionId" defaults; it refuses while any has no school.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_ai_owner_required.sql"]);
  prisma(["db", "push", "--skip-generate", `--schema=${ELEARNING_SCHEMA}`]);
} else {
  console.log("\n▶ Applying Core database migrations (prisma/migrations)…");
  prisma(["migrate", "deploy"]);
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/extensions.sql"]);
  // On an existing database, add the per-school keys before db push, so push has nothing to add and doesn't stop at
  // its "unique constraint will be added" warning. The patch is one transaction, so on a new, empty database this
  // early try fails without changing anything; it runs again after push below.
  prismaTry(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261223_per_school_keys.sql"]);
  // Academic records must have their school. It refuses, changing nothing, while any record has none: run
  // `npm run elearning:ownership -- --apply` first. It also creates the function push needs for the defaults.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_academic_owner_required.sql"]);
  // The same for AI records (step 17): `npm run elearning:ownership -- --only=ai --apply` first if it refuses.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_ai_owner_required.sql"]);
  // The student list's emails: adds the column and its unique index before push.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261231_student_emails.sql"]);
  // The staff list's emails, the same way.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261231_staff_emails.sql"]);
  // Several advisers per level (phase 6): swaps the adviser unique index before push. Refuses if a lecturer advises two levels in a session.
  prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_several_advisers.sql"]);
  // DAPU's tables and unique keys, so push doesn't stop at its unique constraint warnings on an existing database. On a new,
  // empty one these early tries fail or add only what push would; they all run again after push below.
  for (const patch of ["20261226_academic_policies", "20261226_curriculum_management", "20261227_course_programme", "20261228_academic_administration", "20261228_academic_operations", "20261229_dapu_imports", "20261229_plain_timetable_venues", "20261229_remove_optional_teaching_days", "20270101_student_lecturer_operations"])
    prismaTry(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", `prisma/elearning/patches/${patch}.sql`]);
  console.log("\n▶ Creating/updating the E-Learning database schema…");
  prisma(["db", "push", "--skip-generate", `--schema=${ELEARNING_SCHEMA}`]);
}

console.log("\n▶ Applying E-Learning database constraints (prisma/elearning/constraints.sql)…");
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/constraints.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261213_academic_ownership.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261223_per_school_keys.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_academic_owner_required.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_per_school_codes.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_revision_per_school.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_ai_owner_required.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_drop_duplicate_indexes.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_several_advisers.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261224_programme_years_and_merges.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_people_lists.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_academic_policies.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261226_curriculum_management.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261227_course_programme.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261228_academic_administration.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261228_academic_operations.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_dapu_imports.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_plain_timetable_venues.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20261229_remove_optional_teaching_days.sql"]);
prisma(["db", "execute", `--schema=${ELEARNING_SCHEMA}`, "--file", "prisma/elearning/patches/20270101_student_lecturer_operations.sql"]);

console.log(`\n✔ Local databases ready. Add data through the app or Prisma Studio (npm run db:core:studio, npm run db:elearning:studio).\n`);

function prismaTry(args) {
  return spawnSync("npx", ["prisma", ...args], { stdio: "ignore", shell: process.platform === "win32" }).status === 0;
}

function prisma(args, input) {
  const result = spawnSync("npx", ["prisma", ...args], { stdio: input ? ["pipe", "inherit", "inherit"] : "inherit", input, shell: process.platform === "win32" });
  if (result.status !== 0) {
    console.error(`\n✖ \`prisma ${args.join(" ")}\` failed — see the output above and docs/setup.md (Troubleshooting).\n`);
    process.exit(result.status ?? 1);
  }
}
