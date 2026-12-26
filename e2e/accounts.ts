// Accounts for the signed-in end-to-end tests. The tests never create accounts:
// create them yourself in the app the tests run against, then put their details
// in .env.e2e.local (git-ignored) or, in CI, in repository secrets.
//
//   E2E_STUDENT_EMAIL / E2E_STUDENT_PASSWORD   a student account
//   E2E_ADMIN_EMAIL   / E2E_ADMIN_PASSWORD     an account with admin access
//
// Without them the signed-in tests are reported as skipped, which means they
// did not run, not that they passed.
import { expect, test, type Page } from "@playwright/test";

export type Account = { email: string; password: string };

function account(kind: "STUDENT" | "ADMIN"): Account | null {
  const email = process.env[`E2E_${kind}_EMAIL`];
  const password = process.env[`E2E_${kind}_PASSWORD`];
  return email && password ? { email, password } : null;
}

// Call at the top of a describe block: skips the block when the account is missing.
export function requireAccount(kind: "STUDENT" | "ADMIN"): () => Account {
  const found = account(kind);
  test.skip(!found, `Not run: set E2E_${kind}_EMAIL and E2E_${kind}_PASSWORD (see e2e/accounts.ts).`);
  return () => found!;
}

export async function signIn(page: Page, { email, password }: Account) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}
