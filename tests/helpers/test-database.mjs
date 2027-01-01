// tests/helpers/test-database.mjs
//
// Which databases the automated tests use — shared by env.ts (every test) and setup-test-db.mjs (npm run test:db:setup)
// so the two can never disagree.
//
// Tests create, change and delete rows, so they NEVER use the app's own database (DATABASE_URL in .env), which may point
// at your local app data, staging or production. They use their own throwaway databases instead:
//   - TEST_DATABASE_URL / TEST_ELEARNING_DATABASE_URL when set (CI sets both to its throwaway container);
//   - otherwise akadverse_test and akadverse_test_elearning on the local Postgres (127.0.0.1:5433).
// Outside CI, a test database's name must end in "_test" (Core) or "_test_elearning" (E-Learning), so pointing tests
// at the app database by mistake (e.g. .../akadverse) is refused instead of filling it with fake data.

export const DEFAULT_TEST_DATABASE_URL = "postgresql://akadverse:akadverse_local_only@127.0.0.1:5433/akadverse_test";
const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost"]);

export function databaseName(url) {
  return decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
}

function assertThrowaway(url, label, env) {
  const { hostname } = new URL(url);
  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(`Refusing to use a non-local ${label} test database host (${hostname}). Set it to a local Postgres.`);
  }
  if (env.CI !== "true" && !/_test(_elearning)?$/.test(databaseName(url))) {
    throw new Error(
      `Refusing to use "${databaseName(url)}" as the ${label} test database: outside CI its name must end in "_test" or "_test_elearning", ` +
        "so tests can never write into the app's own database. Unset TEST_DATABASE_URL to use the default akadverse_test.",
    );
  }
}

export function testDatabaseUrls(env = process.env) {
  const url = env.TEST_DATABASE_URL || DEFAULT_TEST_DATABASE_URL;
  let elearningUrl = env.TEST_ELEARNING_DATABASE_URL;
  if (!elearningUrl) {
    // Same server, "<core name>_elearning": akadverse_test -> akadverse_test_elearning.
    const derived = new URL(url);
    derived.pathname = `/${databaseName(url)}_elearning`;
    elearningUrl = derived.toString();
  }
  assertThrowaway(url, "Core", env);
  assertThrowaway(elearningUrl, "E-Learning", env);
  return { url, elearningUrl };
}
