// A student account that has no academic record (programme and level) gets an explanation in E-Learning, not an error page.
import { expect, test } from "@playwright/test";
import { cleanUp, liveSchool, newTag, registeredStudent, seedUser, signIn, signOut } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

test("E-Learning explains a missing student record, and opens for a student who has one", async ({ page }) => {
  const school = await liveSchool(tag, "record");
  const without = await seedUser(tag, "student", { institutionId: school.institutionId, domain: school.domain, first: "Norecord" });
  await signIn(page, without.email, without.password);
  for (const path of ["", "/my-learning", "/course-control/registration"]) {
    await page.goto(`/student/e-learning${path}`);
    // While the page streams in, the browser briefly holds a second, hidden copy.
    await expect(page.getByText("Your account has no programme or level at your university yet.").filter({ visible: true })).toBeVisible();
  }
  await page.getByRole("link", { name: "Back to your dashboard" }).click();
  await expect(page).toHaveURL(/\/student\/dashboard/);

  await signOut(page);
  const ready = await registeredStudent(tag, school, "Ready");
  await signIn(page, ready.email, ready.password);
  await page.goto("/student/e-learning/my-learning");
  await expect(page.getByText("Unity Circuits").first()).toBeVisible();
});
