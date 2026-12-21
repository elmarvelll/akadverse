# Running tests

Use npm run typecheck, npm run lint, npm test and npm run build. Existing specialized test scripts still point to their relocated dev/tests implementations. Node's experimental module mocking is required by the existing suites.

Database tests need separate disposable Core and academic PostgreSQL databases with pgvector available. Set TEST_DATABASE_URL and TEST_ELEARNING_DATABASE_URL explicitly; helpers/env.ts guards locality and substitutes dummy providers. Run node dev/tests/helpers/setup-test-db.mjs and node dev/scripts/setup-marketplace-test-db.mjs for isolated test schemas. The latter requires a Core database name ending in _test. Never run setup against production or shared staging.

Browser scripts additionally need a local app, browser module dependencies and test users. Their absence is blocked verification, not a passing test. Live payment, email, AI and OAuth operations are not invoked to make a regression suite pass.
