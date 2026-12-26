// Light or dark is one choice for the sign-in pages, university onboarding and the institution admin area.
import { expect, test, type Page } from "@playwright/test";
import { cleanUp, fakeDomain, newTag, seedUser, signIn, staffOpenSchool } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

const shows = (page: Page, area: ".akv-auth" | ".institution-admin", theme: "light" | "dark") => expect(page.locator(area)).toHaveAttribute("data-theme", theme);
// Two buttons are on some pages, for wide and small screens; only one shows. A click before the page is ready does nothing, so it is retried.
async function change(page: Page, area: ".akv-auth" | ".institution-admin", to: "light" | "dark") {
  await expect(async () => {
    const button = page.getByRole("button", { name: new RegExp(`^${to} mode$`, "i") }).filter({ visible: true }).first();
    if (await page.locator(area).getAttribute("data-theme") !== to) await button.click({ timeout: 2000 });
    await expect(page.locator(area)).toHaveAttribute("data-theme", to, { timeout: 1000 });
  }).toPass();
}

for (const device of ["light", "dark"] as const) {
  test(`sign-in, onboarding and the admin area share one theme (device set to ${device})`, async ({ page }) => {
    const other = device === "light" ? "dark" : "light";
    await page.emulateMedia({ colorScheme: device });
    const { institutionId } = await staffOpenSchool(tag, `theme-${device}`);
    const admin = await seedUser(tag, "institution_admin", { institutionId, domain: fakeDomain("admin-mail", tag), first: "Admin" });

    // Nothing chosen yet: all follow the device.
    await page.goto("/login");
    await shows(page, ".akv-auth", device);
    await change(page, ".akv-auth", other);
    await page.goto("/onboard");
    await shows(page, ".akv-auth", other);
    await signIn(page, admin.email, admin.password);
    await shows(page, ".institution-admin", other);
    // The server already sends the page in that theme, so it doesn't flash.
    expect(await (await page.request.get("/institution-admin")).text()).toContain(`<div data-theme="${other}" class="institution-admin`);

    await page.getByRole("link", { name: "Configuration Panel" }).click();
    await change(page, ".institution-admin", device);
    await expect(page.locator(".institution-admin")).toHaveCSS("background-color", device === "dark" ? "rgb(23, 23, 23)" : "rgb(255, 255, 255)");
    await change(page, ".institution-admin", other);
    await change(page, ".institution-admin", device);
    await page.reload();
    await shows(page, ".institution-admin", device);
    // Signing out, and every page after it, is in the same theme from the start: every theme shown while loading is noted.
    await page.addInitScript(() => {
      const seen = new Set<string>();
      Object.assign(window, { themesShown: seen });
      new MutationObserver(() => { const theme = document.querySelector(".akv-auth")?.getAttribute("data-theme"); if (theme) seen.add(theme); })
        .observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-theme"] });
    });
    await page.getByRole("button", { name: /^Account:/ }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL(/\/login/);
    for (const path of ["/login", "/onboard", "/signup", "/forgot-password"]) {
      await page.goto(path);
      // React has taken over the page, which is when a wrong theme would be corrected.
      await expect.poll(() => page.locator(".akv-auth").evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps")))).toBe(true);
      await page.waitForTimeout(300);
      await shows(page, ".akv-auth", device);
      expect(await page.evaluate(() => [...(window as unknown as { themesShown: Set<string> }).themesShown]), path).toEqual([device]);
    }
  });
}
