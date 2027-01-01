// A signed-in admin: the admin area and the institutions directory. Read-only.
import { expect, test } from "@playwright/test";
import { requireAccount, signIn } from "./accounts";

test.describe("admin", () => {
  const admin = requireAccount("ADMIN");
  test.beforeEach(async ({ page }) => signIn(page, admin()));

  test("opens the admin area and the institutions directory", async ({ page }) => {
    await page.goto("/super-admin/dashboard");
    await expect(page).toHaveURL(/\/super-admin\/dashboard/);
    await page.goto("/super-admin/e-learning");
    const panel = page.getByRole("region", { name: "Institution management" });
    await expect(panel.getByRole("heading", { name: "Institution management" })).toBeVisible();
    await expect(panel.getByPlaceholder("Search by university name")).toBeVisible();
  });
});
