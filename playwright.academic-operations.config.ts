import { defineConfig } from "@playwright/test";
import onboarding from "./playwright.onboarding.config";

// Reuse the existing local-only database validation and dummy provider settings.
// Never reuse an arbitrary dev server, which might point at staging or production.
const port = 3112;
const baseURL = `http://localhost:${port}`;
const server = Array.isArray(onboarding.webServer) ? onboarding.webServer[0] : onboarding.webServer;
export default defineConfig({
  ...onboarding,
  testDir: "src/features/e-learning/shared/academic-operations/__tests__",
  testMatch: "academic-operations.browser.spec.ts",
  outputDir: ".local/playwright/academic-operations-results",
  use: { ...onboarding.use, baseURL },
  webServer: {
    ...server,
    command: `node node_modules/next/dist/bin/next dev -p ${port}`,
    url: `${baseURL}/login`,
    reuseExistingServer: false,
    timeout: 240000,
    env: { ...server?.env, NEXT_DIST_DIR: ".next-e2e", NEXTAUTH_URL: baseURL, AUTH_URL: baseURL, APP_BASE_URL: baseURL },
  },
});
