// Browser test 3 (roles plan): lecturers on the staff list sign up; the admin makes one DAPU, who appoints the other HOD.
// Test database only (see support.ts).
import { expect, test, type Page } from "@playwright/test";
import { academic, cleanUp, core, enterCode, newPassword, newTag, openSignup, pick, signIn, signOut, staffOpenSchool, setKnownCode } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

async function staffSignUp(page: Page, school: Awaited<ReturnType<typeof staffOpenSchool>>, first: string) {
  const local = `${first.toLowerCase()}.${tag}`, email = `${local}@${school.domain}`, staffId = `STF-${first}-${tag}`.toUpperCase();
  const password = newPassword();
  await academic.staffRecord.create({ data: { institutionId: school.institutionId, firstName: first, lastName: `Test ${tag}`, email, staffId, departmentId: school.department.id } });
  await openSignup(page, tag);
  await pick(page, "su-role", "Lecturer");
  await pick(page, "su-institution", school.institution.name);
  await page.locator("#su-email").fill(local);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByTestId("otp-step")).toBeVisible();
  await setKnownCode(email);
  await enterCode(page, "Verify");
  await expect(page.getByTestId("staff-details")).toContainText(staffId);
  await page.locator("#su-password").fill(password);
  await page.getByRole("button", { name: "Confirm and create account" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/signup"));
  return { email, password };
}

test("3. Lecturers sign up from the staff list; one is made DAPU and appoints the other HOD", async ({ page }) => {
  const school = await staffOpenSchool(tag, "a");
  const dapu = await staffSignUp(page, school, "Dapu");
  // Nobody has to approve them: they are in their own area at once.
  await page.goto("/faculty/e-learning");
  await expect(page).toHaveURL(/\/faculty\/e-learning/);
  await signOut(page);
  const lecturer = await staffSignUp(page, school, "Lecturer");
  await signOut(page);

  await signIn(page, school.admin.email, school.admin.password);
  // The old approvals address, from emails sent before.
  await page.goto("/institution-admin/staff");
  await expect(page).toHaveURL(/\/institution-admin\/staff-directory/);
  await page.getByRole("button", { name: `Make Dapu Test ${tag} DAPU` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Make DAPU", exact: true }).click();
  await expect(page.getByRole("button", { name: `Remove Dapu Test ${tag} as DAPU` })).toBeVisible();
  await signOut(page);

  await signIn(page, dapu.email, dapu.password);
  await page.goto("/dapu/e-learning/hods");
  const row = page.getByRole("row").filter({ hasText: school.department.name });
  await row.getByRole("button", { name: "Assign HOD", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: new RegExp(`Lecturer Test ${tag}`) }).check();
  await dialog.getByRole("button", { name: "Assign HOD", exact: true }).click();
  await expect(page.getByText(/HOD appointed/)).toBeVisible();

  const lecturerUser = await core.user.findUniqueOrThrow({ where: { email: lecturer.email } });
  expect(lecturerUser.role).toBe("faculty");
  expect(await academic.hodProfile.count({ where: { userId: lecturerUser.id, departmentId: school.department.id } })).toBe(1);
  await signOut(page);

  // The new HOD signs in as a lecturer account and lands in the HOD area.
  await signIn(page, lecturer.email, lecturer.password);
  await page.goto("/hod/e-learning");
  await expect(page).toHaveURL(/\/hod\/e-learning/);
});
