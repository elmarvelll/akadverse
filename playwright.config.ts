// End-to-end tests: real browser, real app. Specs live in e2e/*.spec.ts.
//
// Locally the tests reuse the dev server on E2E_BASE_URL (default
// http://localhost:3000), or start `npm run dev` if nothing is running there,
// and drive your installed Google Chrome. In CI they start the built app and use
// Playwright's own Chromium. Signed-in tests need the accounts named in
// e2e/accounts.ts; see docs/testing.md.
import { defineConfig, devices } from "@playwright/test";

try { process.loadEnvFile(".env.e2e.local"); } catch { /* optional: credentials for signed-in tests */ }

const ci = !!process.env.CI;
const baseURL = process.env.E2E_BASE_URL ?? (ci ? "http://127.0.0.1:3107" : "http://localhost:3000");
const port = new URL(baseURL).port || "80";

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  // The onboarding specs seed their own data and must only ever run against the test databases: playwright.onboarding.config.ts.
  testIgnore: "onboarding/**",
  // One worker: the specs share one app and its database.
  workers: 1,
  retries: ci ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: ci,
  outputDir: ".local/playwright/results",
  reporter: ci ? [["list"], ["html", { outputFolder: ".local/playwright/report", open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{
    name: "chromium",
    use: { ...devices["Desktop Chrome"], channel: process.env.E2E_CHANNEL ?? (ci ? undefined : "chrome") },
  }],
  webServer: {
    command: ci ? `npm run start -- -p ${port}` : `npm run dev -- -p ${port}`,
    url: `${baseURL}/login`,
    reuseExistingServer: !ci,
    timeout: 180_000,
  },
});
