// Browser test 7 (roles plan): a second school with the same names sees none of the first school's data.
// Test database only (see support.ts).
import { expect, test } from "@playwright/test";
import { academic, cleanUp, liveSchool, newTag, registeredStudent, signIn, signOut } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

test("7. a second school with the same names sees none of the first school's data", async ({ page }) => {
  // Same college, department, programme, course and session names in both.
  const first = await liveSchool(tag, "one", "Unity");
  const second = await liveSchool(tag, "two", "Unity");
  await registeredStudent(tag, first, "Amaka");
  const pending = await registeredStudent(tag, first, "Bayo");
  await academic.courseRegistration.updateMany({ where: { studentUserId: pending.id }, data: { status: "PENDING_HOD", noLevelAdviser: true } });
  await academic.result.create({ data: { institutionId: first.institutionId, studentUserId: pending.id, courseId: first.course.id, academicSessionId: first.session.id, semesterId: first.semester.id, enteredByUserId: first.lecturer.id, totalScore: 64, status: "SUBMITTED" } });

  // The second school's HOD sees no registrations or results from the first.
  await signIn(page, second.hod.email, second.hod.password);
  await page.goto("/hod/e-learning/approvals/course-registration");
  await expect(page.getByText("Nothing waiting on your approval right now.")).toBeVisible();
  await expect(page.getByText(`Bayo Test ${tag}`)).toHaveCount(0);
  await page.goto("/hod/e-learning/approvals/result-upload");
  await expect(page.getByText("No submitted results waiting on your approval right now.")).toBeVisible();
  await signOut(page);

  // The second school's lecturer can't open the first school's course, even with the same code and title.
  await signIn(page, second.lecturer.email, second.lecturer.password);
  const response = await page.goto(`/faculty/e-learning/results/${first.course.id}`);
  // Streamed App Router not-found content can retain the initial HTTP 200.
  expect([200, 403, 404]).toContain(response?.status());
  await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
  await expect(page.getByText(`Amaka Test ${tag}`)).toHaveCount(0);
  await signOut(page);

  // The first school's HOD does see their own waiting registration.
  await signIn(page, first.hod.email, first.hod.password);
  await page.goto("/hod/e-learning/approvals/course-registration");
  await expect(page.getByText(`Bayo Test ${tag}`)).toBeVisible();
});
