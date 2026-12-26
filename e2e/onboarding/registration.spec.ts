// Browser tests 4 and 5 (roles plan):
//   4. A student signs up and registers; an adviser and the HOD approve.
//   5. The same registration when the level has no adviser.
// Test database only (see support.ts).
import { expect, test, type Page } from "@playwright/test";
import { academic, appointAdviser, cleanUp, core, enterCode, liveSchool, newPassword, newTag, openSignup, pick, seedUser, signIn, signOut, setKnownCode } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

type School = Awaited<ReturnType<typeof liveSchool>>;

async function studentSignUp(page: Page, school: School, first: string) {
  const local = `${first.toLowerCase()}.${tag}`;
  const password = newPassword();
  await openSignup(page, tag);
  await pick(page, "su-role", "Student");
  await pick(page, "su-institution", school.institution.name);
  await page.locator("#su-first").fill(first);
  await page.locator("#su-last").fill(`Test ${tag}`);
  // Programme and level come from the university's list, never from the form.
  const matricNumber = `MAT/${tag}/${first.slice(0, 3)}`.toUpperCase();
  await academic.studentRecord.create({ data: { institutionId: school.institutionId, firstName: first, lastName: `Test ${tag}`, admissionYear: 2026, programmeId: school.programme.id, matricNumber } });
  await expect(page.locator("#su-college, #su-programme, #su-level")).toHaveCount(0);
  await page.locator("#su-matric").fill(matricNumber.toLowerCase());
  await page.locator("#su-email").fill(local);
  await page.locator("#su-password").fill(password);
  await page.getByRole("button", { name: /Send verification code/ }).click();
  const email = `${local}@${school.domain}`;
  await setKnownCode(email);
  await enterCode(page, "Verify and create account");
  await page.waitForURL((url) => !url.pathname.startsWith("/signup"));
  return { email, password };
}

async function registerCourse(page: Page, school: School) {
  await page.goto("/student/e-learning/course-control/registration");
  const row = page.getByRole("listitem").filter({ hasText: school.course.code }).first();
  await row.getByRole("button", { name: "Select" }).click();
  await page.getByRole("button", { name: "Register Courses" }).click();
  await expect(page.getByText(/submitted|awaiting|pending/i).first()).toBeVisible();
}

async function hodApproves(page: Page, school: School, studentName: string, expectNoAdviser: boolean) {
  await signIn(page, school.hod.email, school.hod.password);
  await page.goto("/hod/e-learning/approvals/course-registration");
  if (expectNoAdviser) await expect(page.getByText("Levels without a level adviser")).toBeVisible();
  const card = page.locator("div.rounded-2xl").filter({ hasText: studentName }).first();
  if (expectNoAdviser) await expect(card.getByText("No level adviser")).toBeVisible();
  else await expect(card.getByText(/Approved by level adviser/)).toBeVisible();
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText(studentName)).toHaveCount(0);
}

test("4. a student signs up and registers; an adviser and the HOD approve", async ({ page }) => {
  const school = await liveSchool(tag, "reg");
  const adviser = await seedUser(tag, "faculty", { institutionId: school.institutionId, domain: school.domain, first: "Adviser" });
  await academic.facultyProfile.create({ data: { institutionId: school.institutionId, userId: adviser.id, departmentId: school.department.id } });
  await appointAdviser(school, adviser.id);

  const student = await studentSignUp(page, school, "Chidi");
  await registerCourse(page, school);
  await signOut(page);

  await signIn(page, adviser.email, adviser.password);
  await page.goto("/faculty/e-learning/level-adviser/approvals");
  await expect(page.getByText(`Chidi Test ${tag}`).first()).toBeVisible();
  await page.getByRole("button", { name: "Approve", exact: true }).first().click();
  await expect(page.getByText(`Chidi Test ${tag}`)).toHaveCount(0);
  await signOut(page);

  await hodApproves(page, school, `Chidi Test ${tag}`, false);
  const user = await core.user.findUniqueOrThrow({ where: { email: student.email } });
  const registration = await academic.courseRegistration.findFirstOrThrow({ where: { studentUserId: user.id } });
  expect(registration.status).toBe("APPROVED");
  expect(registration.adviserDecidedByUserId).toBe(adviser.id);
  expect(registration.hodDecidedByUserId).toBe(school.hod.id);
});

test("5. the same registration when the level has no adviser goes straight to the HOD", async ({ page }) => {
  const school = await liveSchool(tag, "noadv");
  const student = await studentSignUp(page, school, "Ngozi");
  await registerCourse(page, school);
  const user = await core.user.findUniqueOrThrow({ where: { email: student.email } });
  const waiting = await academic.courseRegistration.findFirstOrThrow({ where: { studentUserId: user.id } });
  expect(waiting.status).toBe("PENDING_HOD");
  expect(waiting.noLevelAdviser).toBe(true);
  await signOut(page);

  await hodApproves(page, school, `Ngozi Test ${tag}`, true);
  expect((await academic.courseRegistration.findUniqueOrThrow({ where: { id: waiting.id } })).status).toBe("APPROVED");
});
