# Testing

Three kinds of test, each with its own file name so you can tell them apart and run each group:

| Kind | File | Where | Runs |
|---|---|---|---|
| Unit | `*.test.ts(x)` | A `__tests__` folder next to the code | `npm test`, on every push |
| Integration | `*.db.test.ts(x)` | A `__tests__` folder next to the code | `npm test`, on every push. Needs the test databases |
| End-to-end | `*.spec.ts` | `e2e/` | `npm run test:e2e`, on pull requests into `staging` and `main` |

A test that fakes parts of the app but uses no database (API route and login tests, for example) is a unit test.

## Everyday checks

```bash
npm run typecheck
npm run lint
npm test
npm run check:architecture
```

For example, tests for `src/services/marketplace/checkout/` go in `src/services/marketplace/checkout/__tests__/`. Shared helpers and fixtures are in `tests/helpers/` and `tests/fixtures/`; import them as `@tests/helpers/...` instead of long `../../` paths.

`npm test` runs every unit and integration test with Node's built-in test runner (through `scripts/run-tests.mjs`, which turns on Node's experimental module mocking). `npm run test:unit` runs only the unit tests and `npm run test:db` only the database ones. To run one area, name its folders: `npm test -- all src/services/marketplace`.

## Test databases

Database tests use their own local databases, never your app's:

| Database | Default |
|---|---|
| Core | `postgresql://akadverse:akadverse_local_only@127.0.0.1:5433/akadverse_test` |
| E-Learning | the same URL with `_elearning` added to the name: `akadverse_test_elearning` |

Set `TEST_DATABASE_URL` only to use a different Core test database; the E-Learning one is always derived from it. Outside CI, the database must be on `localhost` and its name must end in `_test`, so tests can't run against your app's data or a hosted database.

Before the first run, and after schema changes:

```bash
npm run test:db:setup            # creates both test databases if needed, empties them, applies the schemas
TEST_DATABASE_URL=postgresql://akadverse:akadverse_local_only@127.0.0.1:5433/akadverse_test npm run test:marketplace:setup
```

`test:db:setup` wipes the test databases each time. Tests create their own clearly fake data (institutions named "Test University …", emails on `.test` domains) and delete it afterwards.

## End-to-end tests

`npm run test:e2e` runs the Playwright specs in `e2e/` in a real browser against the real app:

- Locally it reuses the app on `http://localhost:3000` if it's running (or starts `npm run dev`) and uses your installed Google Chrome. Point it elsewhere with `E2E_BASE_URL`; use Playwright's own Chromium with `E2E_CHANNEL=chromium` after `npx playwright install chromium`.
- In CI it builds the app against the empty CI test databases and uses Playwright's Chromium.
- Output (traces, screenshots, the HTML report) goes to `.local/playwright/`.

These specs never create accounts. The signed-in specs (`student.spec.ts`, `admin.spec.ts`) use accounts you create yourself in the app they run against, read from `.env.e2e.local` (git-ignored):

```bash
E2E_STUDENT_EMAIL=...
E2E_STUDENT_PASSWORD=...
E2E_ADMIN_EMAIL=...
E2E_ADMIN_PASSWORD=...
```

Without them those specs are reported as **skipped**: they didn't run, which isn't the same as passing. The specs only read; they don't create orders, tasks or other data. In CI, where the database starts empty each run, only the specs that need no account run.

### Onboarding specs

`npm run test:e2e:onboarding` runs the specs in `e2e/onboarding/` (a school joins and sets up, staff and students sign up and are approved, registrations and results are approved, and a second school sees none of the first's data). Unlike the specs above, they create their own fake people and schools, so they only ever use the local test databases: run `npm run test:db:setup` first. `playwright.onboarding.config.ts` starts its own dev server on port 3110 against those databases by default, with its own output folder (`.next-e2e`), dummy provider keys and no email key. After `npm run build`, use `E2E_PRODUCTION_BUILD=1 npm run test:e2e:onboarding` to test the built app without development compilation delays. Both modes use the isolated test databases, and the specs set each sign-up code directly in the test database instead of reading email. `npm run test:e2e` skips this folder.

## Other suites

Feature-specific scripts such as `npm run test:marketplace`, `npm run test:productivity` and `npm run test:learning-ai` are listed in `package.json`. Tests never make live payment, email, AI or OAuth calls.

### Student and lecturer academic operations

After `npm run test:db:setup`, run `npm run test:e2e:academic-operations`. This suite creates its own local-only student/lecturer fixtures and starts an isolated server on port 3112. It checks learning before registration, Applications, independent announcements/read state, timetables, calendars, profile appearance persistence and mobile navigation. Like the onboarding suite, it uses installed Chrome by default (`E2E_CHANNEL` selects another installed channel), dummy providers and the validated throwaway databases; it never reuses a staging-connected server.

Service-level database coverage lives in `src/services/e-learning/academic-operations/__tests__/student-lecturer-operations.db.test.ts`. Run it with `node scripts/run-tests.mjs db src/services/e-learning/academic-operations/__tests__/student-lecturer-operations.db.test.ts`.
