// Onboarding browser tests (roles plan): a school asks to join, sets up, its staff and students sign up, registrations
// and results go through approval, and a second school sees none of it. Specs live in e2e/onboarding/.
//
// They create and delete their own data, so they run ONLY against the local test databases (akadverse_test and
// akadverse_test_elearning; testDatabaseUrls() refuses anything else). This config starts its own dev server on port
// 3110 with those databases, its own output folder (.next-e2e), dummy provider keys and no email key, so codes are
// printed instead of emailed and nothing reaches a real service. Run `npm run test:db:setup` first.
//
//   npm run test:e2e:onboarding
//   E2E_PRODUCTION_BUILD=1 npm run test:e2e:onboarding  # uses the completed npm run build output
import { defineConfig, devices } from "@playwright/test";
import { testDatabaseUrls } from "./tests/helpers/test-database.mjs";

const { url, elearningUrl } = testDatabaseUrls();
const productionBuild = process.env.E2E_PRODUCTION_BUILD === "1";
const port = 3110;
const baseURL = `http://localhost:${port}`;
// Known to the specs, so they can set a sign-up code's hash in the test database (e2e/onboarding/support.ts).
export const E2E_SECRET = "e2e-onboarding-secret-local-only";

const serverEnv: Record<string, string> = {
  NEXT_DIST_DIR: productionBuild ? ".next" : ".next-e2e",
  DATABASE_URL: url,
  DIRECT_URL: url,
  ELEARNING_DATABASE_URL: elearningUrl,
  ELEARNING_DIRECT_URL: elearningUrl,
  NEXTAUTH_URL: baseURL,
  APP_BASE_URL: baseURL,
  NEXTAUTH_SECRET: E2E_SECRET,
  RESEND_API_KEY: "",
  ADMIN_EMAIL: "",
  STORAGE_DRIVER: "local",
  LOCAL_STORAGE_DIR: ".local/e2e-storage",
  ANTHROPIC_API_KEY: "sk-ant-dummy-for-automated-tests",
  PAYSTACK_MODE: "test",
  PAYSTACK_TEST_SECRET_KEY: "sk_test_dummy_for_automated_tests",
  PAYSTACK_SECRET_KEY: "sk_live_dummy_never_used",
  NEXT_PUBLIC_PAYSTACK_KEY: "pk_test_dummy",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  AZURE_AD_CLIENT_ID: "",
  AZURE_AD_CLIENT_SECRET: "",
  AZURE_AD_TENANT_ID: "",
  // No AI service or background AI work in these runs.
  AI_SERVICE_API_KEY: "",
  GEMINI_API_KEY: "",
  AI_INGEST_ENABLED: "false",
  REVISION_GENERATION_ENABLED: "false",
  SIGNUP_CACHE_WEBHOOK_SECRET: "e2e-local-only",
};
// The specs' own database clients read the same URLs.
Object.assign(process.env, { E2E_CORE_URL: url, E2E_ELEARNING_URL: elearningUrl, E2E_SECRET });

export default defineConfig({
  testDir: "e2e/onboarding",
  testMatch: "**/*.spec.ts",
  workers: 1,
  retries: 0,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  outputDir: ".local/playwright/onboarding-results",
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: process.env.E2E_CHANNEL ?? "chrome" } }],
  webServer: {
    command: `node node_modules/next/dist/bin/next ${productionBuild ? "start" : "dev"} -p ${port}`,
    url: `${baseURL}/login`,
    // Never reuse a server: one already on this port might be using another database.
    reuseExistingServer: false,
    timeout: 240_000,
    env: serverEnv,
  },
});
