// tests/helpers/env.ts
//
// MUST be the first import of every test file. Points Prisma at the tests' own
// throwaway databases (akadverse_test / akadverse_test_elearning by default —
// see test-database.mjs; never the app's database) before any app module (and
// its Prisma client) loads, and replaces every provider secret with a dummy, so
// a test run can never touch the app's data, Paystack, or Resend — whatever is in .env.
//
//   npm run test:db:setup          # creates + empties the test databases, applies the schema
//   npm test

import { testDatabaseUrls } from "./test-database.mjs";

const { url, elearningUrl } = testDatabaseUrls();
process.env.ELEARNING_DATABASE_URL = elearningUrl;
process.env.ELEARNING_DIRECT_URL = elearningUrl;
// Storage and the AI provider are faked in tests (tests/helpers/fake-providers.ts); these are never real.
// Pinned so a developer's STORAGE_DRIVER=local in .env (which Prisma loads into this process) can't swap the faked
// Supabase storage for the local-disk driver mid-test.
process.env.STORAGE_DRIVER = "supabase";
process.env.SUPABASE_URL = "https://storage.akadverse.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.SUPABASE_COURSE_MATERIALS_BUCKET = "course-materials";
process.env.ANTHROPIC_API_KEY = "sk-ant-dummy-for-automated-tests";
process.env.NEXTAUTH_SECRET = "test-nextauth-secret";

process.env.DATABASE_URL = url;
process.env.DIRECT_URL = url;
process.env.PAYSTACK_MODE = "test";
process.env.PAYSTACK_TEST_SECRET_KEY = "sk_test_dummy_for_automated_tests";
process.env.PAYSTACK_SECRET_KEY = "sk_live_dummy_never_used";
process.env.NEXT_PUBLIC_PAYSTACK_KEY = "pk_test_dummy";
process.env.RESEND_API_KEY = "re_dummy_for_automated_tests";
process.env.NEXTAUTH_URL = "https://akadverse.test";
// Do not inherit a deployed origin from the shell/.env when checking email and callback URLs.
process.env.APP_BASE_URL = "https://akadverse.test";
process.env.ADMIN_EMAIL = "";
