// Browser test 3 (roles plan): DAPU and lecturers sign up and are approved; DAPU appoints a HOD.
// Test database only (see support.ts).
import { expect, test, type Page } from "@playwright/test";
import { academic, cleanUp, core, enterCode, newPassword, newTag, openSignup, pick, signIn, signOut, staffOpenSchool, setKnownCode } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

async function staffSignUp(page: Page, school: Awaited<ReturnType<typeof staffOpenSchool>>, role: "DAPU" | "Lecturer", first: string) {
  const local = `${first.toLowerCase()}.${tag}`;
  const password = newPassword();
  await openSignup(page, tag);
  await pick(page, "su-role", role);
  await pick(page, "su-institution", school.institution.name);
  await page.locator("#su-first").fill(first);
  await page.locator("#su-last").fill(`Test ${tag}`);
  if (await page.locator("#su-location").isVisible()) await page.locator("#su-location").fill("Ota");
  if (role === "Lecturer") {
    await academic.staffRecord.create({ data: { institutionId: school.institutionId, firstName: first, lastName: `Test ${tag}`, staffId: `STF-${tag}`.toUpperCase(), departmentId: school.department.id } });
    await page.locator("#su-staff-id").fill(`stf-${tag}`);
  }
  await page.locator("#su-email").fill(local);
  await page.locator("#su-password").fill(password);
  await page.getByRole("button", { name: /Send verification code/ }).click();
  const email = `${local}@${school.domain}`;
  await setKnownCode(email);
  await enterCode(page, "Verify and create account");
  await page.waitForURL(/pending-approval/);
  await expect(page.getByText(/waiting for approval|approved/i).first()).toBeVisible();
  return { email, password };
}

test("3. DAPU and a lecturer sign up and are approved; DAPU appoints the lecturer HOD", async ({ page }) => {
  const school = await staffOpenSchool(tag, "a");
  const dapu = await staffSignUp(page, school, "DAPU", "Dapu");
  await signOut(page);
  const lecturer = await staffSignUp(page, school, "Lecturer", "Lecturer");
  await signOut(page);

  // Both wait, with no student or staff access.
  for (const email of [dapu.email, lecturer.email]) {
    const user = await core.user.findUniqueOrThrow({ where: { email }, select: { institutionMembership: { select: { staffStatus: true } } } });
    expect(user.institutionMembership?.staffStatus).toBe("PENDING");
  }

  // The department has no HOD, so the institution admin approves both.
  await signIn(page, school.admin.email, school.admin.password);
  await page.goto("/institution-admin/staff");
  for (const name of ["Dapu", "Lecturer"]) {
    const row = page.getByRole("listitem").filter({ hasText: `${name} Test ${tag}` }).first();
    await row.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByText(`${name} Test ${tag} has been emailed.`)).toBeVisible();
  }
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
