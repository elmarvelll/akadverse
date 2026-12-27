// The institution admin uploads the student and staff lists; people on them sign up. Test database only (see support.ts).
import { expect, test, type Page } from "@playwright/test";
import { academic, cleanUp, enterCode, fakeDomain, liveSchool, newPassword, newTag, openSignup, pick, seedUser, setKnownCode, signIn, signOut } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

const SHOTS = process.env.E2E_SHOTS;
const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, animations: "disabled" }); };
const file = (name: string, ...rows: string[]) => ({ name, mimeType: "text/csv", buffer: Buffer.from(rows.join("\n")) });

async function signUp(page: Page, school: Awaited<ReturnType<typeof liveSchool>>, role: "Student" | "Lecturer", first: string, last: string, field: string, number: string) {
  await openSignup(page, tag);
  await pick(page, "su-role", role);
  await pick(page, "su-institution", school.institution.name);
  await page.locator("#su-first").fill(first);
  await page.locator("#su-last").fill(last);
  await page.locator(field).fill("WRONG1");
  await page.locator("#su-email").fill(`${first.toLowerCase()}.${tag}`);
  await page.locator("#su-password").fill(newPassword());
  await expect.poll(() => page.locator("form").evaluate((form) => { const box = form.closest(".overflow-clip")!; return box.scrollTop === 0 && box.getBoundingClientRect().bottom >= form.getBoundingClientRect().bottom; })).toBe(true);
  await shot(page, `signup-${role}`);
  await page.getByRole("button", { name: /Send verification code/ }).click();
  await expect(page.getByText(/couldn't find you on your university's/)).toBeVisible();
  await page.locator(field).fill(number);
  await page.getByRole("button", { name: /Send verification code/ }).click();
  await setKnownCode(`${first.toLowerCase()}.${tag}@${school.domain}`);
  await enterCode(page, "Verify and create account");
  await page.waitForURL((url) => !url.pathname.startsWith("/signup"));
}

test("the uploaded lists decide who signs up, and with which details", async ({ page }) => {
  const school = await liveSchool(tag, "lists");
  const admin = await seedUser(tag, "institution_admin", { institutionId: school.institutionId, domain: fakeDomain("admin-mail", tag), first: "Admin" });
  await signIn(page, admin.email, admin.password);

  await page.goto("/institution-admin/students");
  await expect(page.getByText("No students yet")).toBeVisible();
  await shot(page, "students-empty");
  const template = await page.request.get("/api/institution-admin/students/template");
  expect(await template.text()).toContain("first name,last name,other names,year of admission,programme,reg no,matric no,level\n");
  const header = "first name,last name,other names,year of admission,programme,reg no,matric no,level";
  await page.locator('input[type="file"]').setInputFiles(file("students.csv", header, "Ada,Obi,,2025,EEP,REG1,MAT1,", "Bola,Ade,,2025,NOPE,REG2,,"));
  await expect(page.getByText('Row 3: There is no programme "NOPE"')).toBeVisible();
  await expect(page.getByRole("button", { name: "Save all rows" })).toHaveCount(0);
  await shot(page, "students-errors");
  await page.locator('input[type="file"]').setInputFiles(file("students.csv", header, "Ada,Obi,,2025,EEP,REG1,MAT1,", "Bola,Ade,Tunde,2024,EEP,REG2,,", "Chi,Eze,,2026,EEP,REG3,,"));
  await expect(page.getByText("Preview: 3 new")).toBeVisible();
  await shot(page, "students-preview");
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByText("3 students")).toBeVisible();
  await expect(page.getByRole("row", { name: /Ada Obi.*MAT1.*200.*2025.*Not signed up/ })).toBeVisible();
  await shot(page, "students-list");

  await page.goto("/institution-admin/staff-directory");
  // The page works once its list has loaded; a file chosen before that is ignored.
  await expect(page.getByText("3 staff", { exact: true })).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles(file("staff.csv", "first name,last name,other names,staff id,department", "Grace,Bello,,STF1,EEE"));
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page).toHaveURL(/show=list$/);
  await expect(page.getByRole("row", { name: /Grace Bello.*STF1.*Electrical.*Not signed up/ })).toBeVisible();
  await shot(page, "staff-list");
  await signOut(page);

  await signUp(page, school, "Student", "ada", "obi", "#su-matric", "reg1");
  const student = await academic.studentRecord.findFirstOrThrow({ where: { institutionId: school.institutionId, regNumber: "REG1" } });
  const profile = await academic.studentProfile.findUniqueOrThrow({ where: { userId: student.userId! } });
  expect([profile.level, profile.matricNumber, profile.programmeId]).toEqual([200, "MAT1", school.programme.id]);
  await signOut(page);
  await signUp(page, school, "Lecturer", "Grace", "Bello", "#su-staff-id", "stf1");
  await expect(page).toHaveURL(/pending-approval/);
  await signOut(page);

  await signIn(page, admin.email, admin.password);
  await page.goto("/institution-admin/students?show=waiting");
  await expect(page.getByText("2 students")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/institution-admin/students");
  await expect(page.getByText("3 students")).toBeVisible();
  await shot(page, "students-phone");
});
