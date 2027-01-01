// A signed-in student: the workspace portal, Marketplace navigation and E-Learning access.
// Read-only: nothing here creates or changes data.
import { expect, test } from "@playwright/test";
import { requireAccount, signIn } from "./accounts";

test.describe("student", () => {
  const student = requireAccount("STUDENT");
  test.beforeEach(async ({ page }) => signIn(page, student()));

  test("lands on the portal with Marketplace, E-Learning and Productivity", async ({ page }) => {
    await expect(page).toHaveURL(/\/student\/dashboard/);
    for (const name of ["Marketplace", "E-Learning", "Productivity Layer"]) {
      await expect(page.getByRole("button", { name: new RegExp(name) })).toBeVisible();
    }
  });

  // Past bug: page padding pushed content under the fixed navbar and hid the back link.
  test("Marketplace pages show their back link below the fixed navbar", async ({ page }) => {
    for (const path of ["/student/marketplace/orders", "/student/marketplace/explore"]) {
      await page.goto(path);
      const back = page.getByRole("link", { name: /^Back to / }).first();
      await expect(back).toBeVisible();
      const nav = await page.locator("nav.fixed").first().boundingBox();
      const link = await back.boundingBox();
      expect(nav, "navbar is rendered").not.toBeNull();
      expect(link!.y, `${path}: back link starts below the navbar`).toBeGreaterThanOrEqual(nav!.y + nav!.height);
    }
  });

  test("E-Learning opens, or explains it isn't available, and never sends the student back to sign-up", async ({ page }) => {
    await page.getByRole("button", { name: /E-Learning/ }).click();
    await expect(page).toHaveURL(/\/e-learning/);
    await expect(page).not.toHaveURL(/\/signup/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });
});
