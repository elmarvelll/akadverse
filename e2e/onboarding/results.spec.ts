// Browser test 6 (roles plan): results are sent back, corrected and approved. Test database only (see support.ts).
import { expect, test } from "@playwright/test";
import { academic, cleanUp, liveSchool, newTag, registeredStudent, signIn, signOut } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

test("6. results are sent back with a note, corrected and approved", async ({ page }) => {
  const school = await liveSchool(tag, "res");
  const student = await registeredStudent(tag, school, "Tolu");
  const resultsPage = `/faculty/e-learning/results/${school.course.id}`;

  await signIn(page, school.lecturer.email, school.lecturer.password);
  await page.goto(resultsPage);
  const row = page.getByRole("row").filter({ hasText: `Tolu Test ${tag}` });
  await row.locator('input[name="test1"]').fill("10");
  await row.locator('input[name="test2"]').fill("10");
  await row.locator('input[name="exam"]').fill("30");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row.getByText(/50/)).toBeVisible();
  await page.getByRole("button", { name: "Submit Results" }).click();
  await expect(page.getByText(/submitted and are no longer editable/)).toBeVisible();
  await signOut(page);

  await signIn(page, school.hod.email, school.hod.password);
  await page.goto("/hod/e-learning/approvals/result-upload");
  await page.getByText("Send back to the lecturer").click();
  await page.getByLabel("What should the lecturer fix?").fill("The exam score looks too low. Please check the script.");
  await page.getByRole("button", { name: "Send back" }).click();
  await expect(page.getByText(/Sent 1 result back/)).toBeVisible();
  await signOut(page);

  await signIn(page, school.lecturer.email, school.lecturer.password);
  await page.goto(resultsPage);
  await expect(page.getByText("The exam score looks too low. Please check the script.").filter({ visible: true })).toBeVisible();
  const again = page.getByRole("row").filter({ hasText: `Tolu Test ${tag}` });
  await again.locator('input[name="test1"]').fill("10");
  await again.locator('input[name="test2"]').fill("10");
  await again.locator('input[name="exam"]').fill("55");
  await again.getByRole("button", { name: "Save" }).click();
  await expect(again.getByText(/75/)).toBeVisible();
  await page.getByRole("button", { name: "Submit Results" }).click();
  await signOut(page);

  await signIn(page, school.hod.email, school.hod.password);
  await page.goto("/hod/e-learning/approvals/result-upload");
  await page.getByRole("button", { name: "Approve & Publish" }).click();
  await expect(page.getByText(/1 result approved and published/)).toBeVisible();

  const result = await academic.result.findFirstOrThrow({ where: { studentUserId: student.id, courseId: school.course.id } });
  expect(result.status).toBe("PUBLISHED");
  expect(result.totalScore).toBe(75);
  expect(result.approvedByUserId).toBe(school.hod.id);
  expect(result.returnNote).toBe("The exam score looks too low. Please check the script.");
});
