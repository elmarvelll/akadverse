// The institution admin uploads the student and staff lists; people on them sign up. Test database only (see support.ts).
import { expect, test, type Page } from "@playwright/test";
import { academic, cleanUp, enterCode, fakeDomain, liveSchool, newPassword, newTag, openSignup, pick, seedUser, setKnownCode, signIn, signOut } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

const SHOTS = process.env.E2E_SHOTS;
const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, animations: "disabled" }); };
const file = (name: string, ...rows: string[]) => ({ name, mimeType: "text/csv", buffer: Buffer.from(rows.join("\n")) });

/** Waits until the form's opening animation is over; fails if it stays cut off. */
const wholeForm = (page: Page) => expect.poll(() => page.locator("form").evaluate((form) => {
  for (let box = form.closest(".overflow-clip"); box; box = box.parentElement!.closest(".overflow-clip")) if (box.scrollTop !== 0 || box.getBoundingClientRect().bottom < form.getBoundingClientRect().bottom) return false;
  return true;
})).toBe(true);

/** Email, code, read-only details, password. */
async function studentSignUp(page: Page, school: Awaited<ReturnType<typeof liveSchool>>) {
  await openSignup(page, tag);
  await pick(page, "su-role", "Student");
  await pick(page, "su-institution", school.institution.name);
  await expect(page.locator("#su-first, #su-matric, #su-password")).toHaveCount(0);
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await page.locator("#su-email").fill(`stranger.${tag}`);
  await wholeForm(page);
  await shot(page, "signup-email");
  await next.click();
  await expect(page.getByText(/hasn't added stranger\./)).toBeVisible();
  await expect(page.getByRole("link", { name: "Contact your school's admin" })).toHaveAttribute("href", /^mailto:ict@support\.test\?subject=/);
  await wholeForm(page);
  await shot(page, "signup-not-on-list");
  await page.locator("#su-email").fill(`ada.${tag}`);
  await next.click();
  await expect(page.getByTestId("otp-step")).toBeVisible();
  await expect(page.getByText("MAT1")).toHaveCount(0);
  await setKnownCode(`ada.${tag}@${school.domain}`);
  await enterCode(page, "Verify");
  const details = page.getByTestId("student-details");
  for (const text of ["Ada Obi", `ada.${tag}@${school.domain}`, "MAT1", "REG1", "200 Level"]) await expect(details).toContainText(text);
  await expect(details.locator("input")).toHaveCount(0);
  await page.locator("#su-password").fill(newPassword());
  await wholeForm(page);
  await shot(page, "signup-confirm");
  await page.setViewportSize({ width: 390, height: 844 });
  await wholeForm(page);
  await shot(page, "signup-confirm-phone");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "Confirm and create account" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/signup"));
}

/** The same steps, from the staff list. */
async function lecturerSignUp(page: Page, school: Awaited<ReturnType<typeof liveSchool>>) {
  await openSignup(page, tag);
  await page.locator("#su-role").click();
  await expect(page.getByRole("option")).toHaveText([/Student/, /Lecturer/]);
  await shot(page, "signup-roles");
  await page.keyboard.press("Escape");
  await pick(page, "su-role", "Lecturer");
  await pick(page, "su-institution", school.institution.name);
  await expect(page.locator("#su-first, #su-staff-id, #su-password")).toHaveCount(0);
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await page.locator("#su-email").fill(`stranger.${tag}`);
  await next.click();
  await expect(page.getByText(/hasn't added stranger\./)).toBeVisible();
  await wholeForm(page);
  await shot(page, "lecturer-not-on-list");
  await page.locator("#su-email").fill(`grace.${tag}`);
  await next.click();
  await expect(page.getByTestId("otp-step")).toBeVisible();
  await expect(page.getByText("STF1")).toHaveCount(0);
  await setKnownCode(`grace.${tag}@${school.domain}`);
  await enterCode(page, "Verify");
  const details = page.getByTestId("staff-details");
  for (const text of ["Grace Bello", `grace.${tag}@${school.domain}`, "STF1", school.department.name]) await expect(details).toContainText(text);
  await expect(details.locator("input")).toHaveCount(0);
  await page.locator("#su-password").fill(newPassword());
  await wholeForm(page);
  await shot(page, "lecturer-confirm");
  await page.setViewportSize({ width: 390, height: 844 });
  await wholeForm(page);
  await shot(page, "lecturer-confirm-phone");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "Confirm and create account" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/signup"));
}

test("the uploaded lists decide who signs up, and with which details", async ({ page }) => {
  const school = await liveSchool(tag, "lists");
  const admin = await seedUser(tag, "institution_admin", { institutionId: school.institutionId, domain: fakeDomain("admin-mail", tag), first: "Admin" });
  await signIn(page, admin.email, admin.password);

  await page.goto("/institution-admin/configuration");
  await page.getByLabel("Student support email").fill("ict@support.test");
  await shot(page, "support-email");
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByText("University details saved")).toBeVisible();

  await page.goto("/institution-admin/students");
  await expect(page.getByText("No students yet")).toBeVisible();
  await shot(page, "students-empty");
  const template = await page.request.get("/api/institution-admin/students/template");
  expect(await template.text()).toContain("first name,last name,other names,school email,year of admission,programme,reg no,matric no,level\n");
  const header = "first name,last name,other names,school email,year of admission,programme,reg no,matric no,level";
  const mail = (first: string) => `${first}.${tag}@${school.domain}`;
  // A check that fails says so on the page, and Try again sends the same file.
  const importUrl = "**/api/institution-admin/students/import";
  await page.route(importUrl, async (route) => { await new Promise((done) => setTimeout(done, 900)); await route.fulfill({ status: 500, json: { error: "Something went wrong. Please try again." } }); });
  // The template: a spinner until the file arrives.
  await page.route("**/students/template", async (route) => { await new Promise((done) => setTimeout(done, 700)); await route.continue(); });
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download the template" }).click(),
    expect(page.getByRole("button", { name: "Downloading…" })).toBeDisabled().then(() => shot(page, "students-template")),
  ]);
  expect(saved.suggestedFilename()).toMatch(/^akadverse-student.*\.csv$/);
  await expect(page.getByRole("button", { name: "Download the template" })).toBeEnabled();
  await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles(file("students.csv", header, `Ada,Obi,,${mail("ada")},2025,EEP,REG1,MAT1,`));
  await expect(page.getByText("Checking every row…")).toBeVisible();
  await shot(page, "students-checking");
  await expect(page.getByText("This file wasn't checked. Nothing was saved.")).toBeVisible();
  await shot(page, "students-failed");
  await page.unroute(importUrl);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Preview: 1 new")).toBeVisible();
  await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles(file("students.csv", header, `Ada,Obi,,${mail("ada")},2025,EEP,REG1,MAT1,`, `Bola,Ade,,${mail("bola")},2025,NOPE,REG2,,`));
  await expect(page.getByText('Row 3: There is no programme "NOPE"')).toBeVisible();
  await expect(page.getByRole("button", { name: "Save all rows" })).toHaveCount(0);
  await shot(page, "students-errors");
  await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles(file("students.csv", header, `Ada,Obi,,${mail("ada")},2025,EEP,REG1,MAT1,`, `Bola,Ade,Tunde,${mail("bola")},2024,EEP,REG2,,`, `Chi,Eze,,${mail("chi")},2026,EEP,REG3,,`));
  await expect(page.getByText("Preview: 3 new")).toBeVisible();
  await expect(page.getByText("The file needs fixing")).toHaveCount(0);
  await shot(page, "students-preview");
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByText("Saved: 3 new, 0 updated, 0 unchanged.")).toBeVisible();
  await expect(page.getByText("3 students")).toBeVisible();
  await expect(page.getByRole("row", { name: /Ada Obi.*MAT1.*200.*2025.*Not signed up/ })).toBeVisible();
  await shot(page, "students-list");

  // One student corrected and one deleted, without another upload.
  await expect(page.getByRole("link", { name: "Edit Bola Tunde Ade" })).toHaveCount(0);
  await page.getByRole("link", { name: "View Bola Tunde Ade" }).click();
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(page.getByLabel("School email")).toHaveValue(mail("bola"));
  await shot(page, "student-edit");
  await page.getByLabel("Matric no").fill("MAT1");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "MAT1" })).toContainText("Matric no MAT1 already belongs to Ada Obi");
  await page.getByLabel("Matric no").fill("mat2");
  await pick(page, "student-level", "400 Level");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "Bola Tunde Ade" })).toBeVisible();
  await page.getByRole("link", { name: "All students" }).click();
  await expect(page.getByRole("row", { name: /Bola Tunde Ade.*MAT2.*400/ })).toBeVisible();
  await page.getByRole("button", { name: "Delete Chi Eze" }).click();
  await shot(page, "student-delete");
  await dialog.getByRole("button", { name: "Delete student" }).click();
  await expect(page.getByText("2 students")).toBeVisible();
  await expect(page.getByText("Chi Eze", { exact: true })).toHaveCount(0);

  await page.goto("/institution-admin/staff-directory");
  // The page works once its list has loaded; a file chosen before that is ignored.
  await expect(page.getByText("0 staff", { exact: true })).toBeVisible();
  await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles(file("staff.csv", "first name,last name,other names,school email,staff id,department", `Grace,Bello,,${mail("grace")},STF1,EEE`));
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByRole("row", { name: /Grace Bello.*STF1.*Electrical.*Not signed up/ })).toBeVisible();
  // Leaving and coming back still shows them.
  await page.goto("/institution-admin/students");
  await page.getByRole("link", { name: "Staff", exact: true }).click();
  await expect(page.getByRole("row", { name: /Grace Bello.*STF1.*Electrical.*Not signed up/ })).toBeVisible();
  await shot(page, "staff-list");
  await signOut(page);

  // No academic session yet: the student still gets an account, and E-Learning opens for them once there is one.
  const setCurrent = async (isCurrent: boolean) => {
    if (!isCurrent) await academic.semester.updateMany({ where: { institutionId: school.institutionId }, data: { isCurrent } });
    await academic.academicSession.update({ where: { id: school.session.id }, data: { isCurrent } });
    if (isCurrent) await academic.semester.update({ where: { id: school.semester.id }, data: { isCurrent } });
  };
  await setCurrent(false);
  await studentSignUp(page, school);
  await page.goto("/student/productivity-layer");
  await expect(page).toHaveURL(/productivity-layer/);
  await expect(page.getByRole("heading").first()).toBeVisible();
  await page.goto("/student/marketplace");
  await expect(page).toHaveURL(/marketplace/);
  await page.goto("/student/e-learning");
  await expect(page.getByText(/hasn't set up its academic session yet/).filter({ visible: true })).toBeVisible();
  await shot(page, "elearning-no-session");
  await setCurrent(true);
  await page.goto("/student/e-learning");
  await expect(page.getByText("200 Level", { exact: true }).filter({ visible: true })).toBeVisible();
  const student = await academic.studentRecord.findFirstOrThrow({ where: { institutionId: school.institutionId, regNumber: "REG1" } });
  const profile = await academic.studentProfile.findUniqueOrThrow({ where: { userId: student.userId! } });
  expect([profile.level, profile.matricNumber, profile.programmeId]).toEqual([200, "MAT1", school.programme.id]);
  await signOut(page);
  await lecturerSignUp(page, school);
  await page.goto("/faculty/e-learning");
  await expect(page).toHaveURL(/\/faculty\/e-learning/);
  await shot(page, "lecturer-area");
  await signOut(page);

  await signIn(page, admin.email, admin.password);
  await page.goto("/institution-admin/staff-directory");
  await page.getByRole("button", { name: "Make Grace Bello DAPU" }).click();
  await shot(page, "dapu-dialog");
  await dialog.getByRole("button", { name: "Make DAPU", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove Grace Bello as DAPU" })).toBeVisible();
  await shot(page, "staff-dapu");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "staff-phone");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "Remove Grace Bello as DAPU" }).click();
  await shot(page, "dapu-remove-dialog");
  await dialog.getByRole("button", { name: "Remove DAPU", exact: true }).click();
  await expect(page.getByRole("button", { name: "Make Grace Bello DAPU" })).toBeVisible();

  // Grace's own page: details and activity, edit on a page of its own, delete.
  await page.getByRole("link", { name: "View Grace Bello" }).click();
  await expect(page.getByRole("heading", { name: "Grace Bello" })).toBeVisible();
  await expect(page.getByText("With their password").first()).toBeVisible();
  await expect(page.getByText("Made Grace Bello DAPU")).toBeVisible();
  await shot(page, "staff-details");
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  await expect(page.getByLabel("School email")).toBeDisabled();
  await shot(page, "staff-edit");
  await page.getByLabel("Staff ID").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "staff id is missing" })).toBeVisible();
  await page.getByLabel("Staff ID").fill("STF9");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Edited the lecturer Grace Bello")).toBeVisible();
  await expect(page.getByText("STF9")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Grace Bello" })).toBeVisible();
  await shot(page, "staff-details-phone");
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(dialog).toContainText("will need another lecturer");
  await shot(page, "staff-delete-phone");
  await dialog.getByRole("button", { name: "Delete lecturer" }).click();
  await expect(page).toHaveURL(/staff-directory$/);
  await expect(page.getByRole("link", { name: "View Grace Bello" })).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/institution-admin/students?show=waiting");
  await expect(page.getByText("1 student", { exact: true })).toBeVisible();
  // Ada has signed up, so her email is fixed; deleting her closes her account.
  await page.goto("/institution-admin/students");
  await expect(page.getByText("2 students")).toBeVisible();
  await shot(page, "students-actions");
  await page.getByRole("link", { name: "View Ada Obi" }).click();
  await expect(page.getByRole("heading", { name: "Ada Obi" })).toBeVisible();
  await expect(page.getByText("Signed in", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("With their password").first()).toBeVisible();
  await expect(page.getByText("Last sign-in")).toBeVisible();
  await shot(page, "student-details");
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByLabel("School email")).toBeDisabled();
  await page.getByLabel("Other names").fill("Grace");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "Ada Grace Obi" })).toBeVisible();
  await expect(page.getByText("Edited the student Ada Obi")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "student-details-phone");
  await page.getByRole("link", { name: "All students" }).click();
  await expect(page.getByText("2 students")).toBeVisible();
  await shot(page, "students-phone");
  await page.getByRole("link", { name: "View Ada Grace Obi" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(dialog).toContainText("won't be able to sign in again");
  await shot(page, "student-delete-phone");
  await dialog.getByRole("button", { name: "Delete student" }).click();
  await expect(page.getByText("1 student", { exact: true })).toBeVisible();
  await expect(page.getByText("Ada Grace Obi", { exact: true })).toHaveCount(0);
});

test("someone on the list from before a domain change signs up by typing their whole email", async ({ page }) => {
  const school = await liveSchool(tag, "moved");
  const email = `hope.${tag}@${fakeDomain("before-the-change", tag)}`;
  await academic.staffRecord.create({ data: { institutionId: school.institutionId, firstName: "Hope", lastName: "Ike", email, staffId: "OLD1", departmentId: school.department.id } });
  await openSignup(page, tag);
  await pick(page, "su-role", "Lecturer");
  await pick(page, "su-institution", school.institution.name);
  await expect(page.getByTestId("email-domain")).toHaveText(`@${school.domain}`);
  await page.locator("#su-email").fill(email);
  await expect(page.getByTestId("email-domain")).toHaveCount(0);
  await expect(page.getByTestId("full-email")).toHaveText(email);
  await wholeForm(page);
  await shot(page, "signup-whole-email");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByTestId("otp-step")).toBeVisible();
  await setKnownCode(email);
  await enterCode(page, "Verify");
  await expect(page.getByTestId("staff-details")).toContainText(email);
});
