// Flows that need no account: route protection, sign-in errors, sign-up and password reset.
import { expect, test } from "@playwright/test";

test("signed-out visitors are sent to sign-in, and come back to the page they asked for", async ({ page }) => {
  for (const path of ["/student/dashboard", "/student/marketplace", "/student/e-learning", "/super-admin/dashboard"]) {
    await page.goto(path);
    await expect(page).toHaveURL((url) => url.pathname === "/login" && url.searchParams.get("callbackUrl") === path);
  }
  await expect(page.getByRole("heading", { name: "Welcome to Akadverse" })).toBeVisible();
});

test("a wrong email or password shows a clear error and stays on sign-in", async ({ page }) => {
  await page.goto("/login");
  // A .test address can never belong to a real account.
  await page.getByLabel("Email").fill("nobody@e2e.test");
  await page.getByLabel("Password", { exact: true }).fill("not-a-real-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("That email and password don't match.")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("sign-up asks for a role, then for the institution", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Join Akadverse" })).toBeVisible();
  await page.getByRole("combobox", { name: "Role" }).click();
  await page.getByRole("option", { name: "Student", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Role" })).toContainText("Student");
  await expect(page.getByText("Create your student account.")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Institution" })).toBeVisible();
});

test("forgot password is reachable from sign-in and asks for an email", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL(/\/forgot-password/);
  await expect(page.getByLabel("Email")).toBeVisible();
});
