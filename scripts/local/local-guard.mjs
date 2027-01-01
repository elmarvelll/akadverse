// scripts/local/local-guard.mjs
//
// The one safety check every local database command runs before touching a database: load `.env`, then refuse to
// continue unless EVERY database URL points at this machine. This is what makes `npm run db:local:reset` and
// `npm run db:local:setup` impossible to run against staging/production by accident (a copied production .env,
// a wrong terminal, etc.).
//
// One narrow exception: a developer's OWN throwaway Supabase test project. List its project ref(s) in
// TEST_SUPABASE_PROJECT_REFS (comma-separated) and a Supabase URL is accepted only if its ref is on that list.
// Never put a staging or production project's ref there.

import { existsSync } from "node:fs";

const DATABASE_VARS = ["DATABASE_URL", "DIRECT_URL", "ELEARNING_DATABASE_URL", "ELEARNING_DIRECT_URL"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "host.docker.internal"]);

// The Supabase project ref a URL connects to: `postgres.<ref>@…pooler.supabase.com` or `…@db.<ref>.supabase.co`.
function supabaseProjectRef(url) {
  if (url.hostname.endsWith(".pooler.supabase.com")) return decodeURIComponent(url.username).match(/^postgres\.([a-z0-9]+)$/)?.[1] ?? null;
  return url.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/)?.[1] ?? null;
}

function allowedTestProjectRefs() {
  return new Set((process.env.TEST_SUPABASE_PROJECT_REFS ?? "").split(",").map((ref) => ref.trim()).filter(Boolean));
}

export function loadDotEnv() {
  if (!existsSync(".env")) {
    fail("No .env file found at the repository root.\n  Create it with:  cp scripts/local/.env.example .env\n  (run commands from the repository root)");
  }
  // Values already set in the shell win over .env, matching Prisma/Next.js behaviour.
  process.loadEnvFile(".env");
}

export function assertLocalDatabases() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    fail("NODE_ENV=production / VERCEL is set. The for_Developers database commands only run in local development.");
  }
  const testRefs = allowedTestProjectRefs();
  for (const name of DATABASE_VARS) {
    const value = process.env[name];
    if (!value) fail(`${name} is not set in .env. Copy it from scripts/local/.env.example.`);
    let url;
    try {
      url = new URL(value);
    } catch {
      fail(`${name} is not a valid database URL.`);
    }
    const host = url.hostname;
    const ref = supabaseProjectRef(url);
    if (ref && testRefs.has(ref)) {
      console.log(`  ${name} → Supabase TEST project "${ref}" (listed in TEST_SUPABASE_PROJECT_REFS)`);
      continue;
    }
    if (!LOCAL_HOSTS.has(host)) {
      fail(
        `${name} points at "${host}", which is not this machine.\n` +
          "  These commands can DELETE and overwrite data, so they only run against a local database.\n" +
          "  Use the local URLs from scripts/local/.env.example. Never point local tooling at staging or production."
      );
    }
  }
}

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}
