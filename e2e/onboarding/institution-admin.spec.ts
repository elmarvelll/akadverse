// The institution admin area on its own: from an empty overview through every setup step to open staff sign-up, then
// approving DAPU. Test database only (see support.ts); the school and people are made directly, not through sign-up.
import { expect, test } from "@playwright/test";
import { cleanUp, core, fakeDomain, newTag, seedUser, signIn } from "./support";

const tag = newTag();
test.afterAll(async () => { await cleanUp(tag); });

test("the overview tracks setup, each step has its own page, and staff are approved from the sidebar", async ({ page }) => {
  const domain = fakeDomain("setup", tag);
  const { id: institutionId } = await core.institution.create({ data: {
    name: `Test University Setup ${tag}`, identityKey: `TEST:e2e-setup-${tag}`, slug: `test-university-e2e-setup-${tag}`, country: "Nigeria", countryCode: "NG",
    defaultDomain: domain, discoveredDomains: [domain], isApproved: true, isActive: true, elearningEnabled: true, stage: "SETUP" } });
  const admin = await seedUser(tag, "institution_admin", { institutionId, domain: fakeDomain("admin-mail", tag), first: "Admin" });
  await signIn(page, admin.email, admin.password);
  await expect(page).toHaveURL(/\/institution-admin$/);
  const menu = page.getByRole("navigation", { name: "Institution admin" });
  await expect(page.getByText(/0 of 5 done/)).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Staff and students can't use E-Learning until setup is done");

  await page.getByRole("link", { name: "Add domains" }).click();
  await page.getByLabel("Students' email domain").fill(`stu.${domain}`);
  await page.getByLabel("Lecturers' email domain").fill(domain);
  // A failed save says why in a toast; saving properly replaces it, and it can be closed.
  const notices = page.getByRole("list", { name: "Notifications" });
  await page.getByLabel("DAPU's email domain").fill("gmail.com");
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(notices.getByRole("alert")).toContainText("public email provider");
  await page.getByLabel("DAPU's email domain").fill(domain);
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(page.getByText("Email domains saved")).toBeVisible();
  await expect(notices.getByRole("listitem")).toHaveCount(1);
  await notices.getByRole("button", { name: "Close notification" }).click();
  await expect(notices.getByRole("listitem")).toHaveCount(0);
  // Going back shows the step as done, not a cached copy from before.
  await page.goBack();
  await expect(page.getByText(/1 of 5 done/)).toBeVisible();

  await page.getByRole("link", { name: "FAQs" }).click();
  await expect(page).toHaveURL(/\/institution-admin\/faqs$/);
  await expect(page.getByText("Build in progress")).toBeVisible();

  await menu.getByRole("link", { name: "Staff approvals" }).click();
  await expect(page.getByText(/opens later in your setup/)).toBeVisible();

  await menu.getByRole("link", { name: "Colleges & departments" }).click();
  const csv = `college code,college,department code,department,programme code,programme\nCST,College of Science ${tag},CIS,Computer Science Department,CSC,Computer Science`;
  await page.locator('input[type="file"][accept=".csv,text/csv"]').setInputFiles({ name: "structure.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByRole("heading", { name: "Programmes (1)" })).toBeVisible();

  await menu.getByRole("link", { name: "Semesters" }).click();
  await page.getByLabel("Semester 1", { exact: true }).fill("Alpha");
  await page.getByLabel("Semester 2", { exact: true }).fill("Omega");
  await page.getByRole("button", { name: "Save semester names" }).click();
  await expect(page.getByText("Semester names saved")).toBeVisible();

  await menu.getByRole("link", { name: "Overview" }).click();
  await expect(page.getByText("Everything is set up.")).toBeVisible();
  await page.getByRole("button", { name: "Open staff sign-up" }).click();
  await page.getByRole("button", { name: "Yes, open staff sign-up" }).click();
  await expect(page.getByText(/Lecturers and DAPU can sign up/)).toBeVisible();
  await expect(page.getByRole("note")).toHaveCount(0);

  await seedUser(tag, "dapu", { institutionId, domain, staffStatus: "PENDING", first: "Dapu" });
  const refresh = page.getByRole("button", { name: "Refresh", exact: true });
  await refresh.click();
  await expect(refresh).toBeDisabled();
  await expect(refresh).toBeEnabled();
  await expect(page.getByText("Review now")).toBeVisible();
  await expect(page.getByText("Updated just now")).toBeVisible();
  // The stage shows under the university's name. The top bar has search, and a notification that goes once the person is approved.
  const bar = page.getByRole("banner");
  await expect(page.getByRole("complementary").getByText("Staff open", { exact: true })).toBeVisible();
  await bar.getByLabel("Search your university").fill("computer science csc");
  await bar.getByRole("link", { name: /Programme · CSC/ }).click();
  await expect(page).toHaveURL(/\/institution-admin\/structure#/);
  await menu.getByRole("link", { name: "Overview" }).click();
  // A page opened from a scrolled one still starts below the sticky top bar.
  await expect(page.getByRole("heading", { name: "Setup" })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 80));
  await menu.getByRole("link", { name: "Colleges & departments" }).click();
  await expect(page.getByText(/Type them in one at a time/)).toBeVisible();
  await expect.poll(async () => (await page.getByText(/Type them in one at a time/).boundingBox())?.y ?? 0).toBeGreaterThan(72);
  await menu.getByRole("link", { name: "Overview" }).click();
  await bar.getByRole("button", { name: "Notifications, 1 new" }).click();
  await expect(bar.getByRole("link", { name: /is waiting for approval/ })).toBeVisible();
  // What was saved above stays in the bell until it is cleared, also after a reload.
  await expect(bar.getByRole("link", { name: /Saved the email domains/ })).toBeVisible();
  await bar.getByRole("button", { name: "Clear: Saved the email domains" }).click();
  await expect(bar.getByRole("link", { name: /Saved the email domains/ })).toHaveCount(0);
  await page.reload();
  await bar.getByRole("button", { name: "Notifications, 1 new" }).click();
  await expect(bar.getByRole("link", { name: /Saved the semester names/ })).toBeVisible();
  await expect(bar.getByRole("link", { name: /Saved the email domains/ })).toHaveCount(0);
  await page.keyboard.press("Escape");
  // Each number opens its list: students, staff with that role, or the approvals.
  const student = await seedUser(tag, "student", { institutionId, domain: `stu.${domain}`, first: "Stella" });
  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Students" }).click();
  await expect(page).toHaveURL(/\/institution-admin\/students\?show=joined$/);
  await expect(page.getByRole("cell", { name: student.email })).toBeVisible();
  await page.getByLabel("Search students").fill("nobody here");
  await expect(page.getByText("Nobody matches “nobody here”")).toBeVisible();
  await menu.getByRole("link", { name: "Overview" }).click();
  await main.getByRole("link", { name: "DAPU" }).click();
  await expect(page).toHaveURL(/\/staff-directory\?role=dapu$/);
  await expect(page.getByText("No DAPU members yet")).toBeVisible();
  await page.getByRole("combobox", { name: "Show" }).click();
  await page.getByRole("option", { name: "All staff" }).click();
  await expect(page).toHaveURL(/\/staff-directory$/);
  await expect(page.getByText("No staff yet")).toBeVisible();
  await menu.getByRole("link", { name: "Overview" }).click();
  // Anywhere on the card works, not only its label.
  await main.getByText("Review now").click({ force: true });
  await expect(page).toHaveURL(/\/institution-admin\/staff$/);
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Staff member approved")).toBeVisible();
  await bar.getByRole("button", { name: "Notifications", exact: true }).click();
  await bar.getByRole("button", { name: "Clear all" }).click();
  await expect(bar.getByText("No notifications.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goBack();
  await expect(page.getByText("All caught up")).toBeVisible();
  await main.getByRole("link", { name: "DAPU" }).click();
  await expect(page.getByRole("cell", { name: /Dapu Test/ })).toBeVisible();

  // Everything done above is in the audit log, newest first. Team is where admins are managed.
  await menu.getByRole("link", { name: "Audit log" }).click();
  await expect(page).toHaveURL(/\/institution-admin\/audit-log$/);
  await expect(page.getByRole("row").nth(1)).toContainText(/Approved Dapu Test .* as DAPU/);
  await expect(page.getByText("Opened staff sign-up")).toBeVisible();
  await expect(page.getByText("Alpha, Omega")).toBeVisible();
  await page.getByRole("combobox", { name: "Show" }).click();
  await page.getByRole("option", { name: "Team" }).click();
  await expect(page.getByText("No changes yet")).toBeVisible();
  await menu.getByRole("link", { name: "Team" }).click();
  await expect(page).toHaveURL(/\/institution-admin\/team$/);
  await expect(page.getByText("Invite another admin")).toBeVisible();
  await menu.getByRole("link", { name: "Configuration Panel" }).click();
  await expect(page).toHaveURL(/\/institution-admin\/configuration$/);
  // Dark mode covers the whole area and is still on after a reload.
  const area = page.locator(".institution-admin");
  await expect(area).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(area).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await page.reload();
  await expect(area).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Light mode" }).click();
  await expect(area).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.getByLabel("University name").fill(`Renamed University ${tag}`);
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByText("University details saved")).toBeVisible();
  await expect(page.getByRole("complementary").getByText(`Renamed University ${tag}`)).toBeVisible();
  // A 1x1 PNG. It replaces the first letter in the sidebar.
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Logo file").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText("Logo saved")).toBeVisible();
  await expect.poll(() => page.getByRole("complementary").locator("img").evaluateAll((images) => images.some((image) => (image as HTMLImageElement).naturalWidth === 1))).toBe(true);
  await page.getByRole("switch", { name: "Productivity" }).click();
  await page.getByRole("button", { name: "Yes, turn off" }).click();
  await expect(page.getByRole("switch", { name: "Productivity" })).not.toBeChecked();
  await page.getByRole("switch", { name: "Staff waiting for approval" }).click();
  await expect(page.getByRole("switch", { name: "Staff waiting for approval" })).not.toBeChecked();
  expect(await core.institution.findUniqueOrThrow({ where: { id: institutionId }, select: { productivityEnabled: true, elearningEnabled: true } })).toEqual({ productivityEnabled: false, elearningEnabled: true });
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.getByText("Logo removed")).toBeVisible();
});

test("a live university changes a saved email domain once a super admin approves", async ({ page, browser }) => {
  const domain = fakeDomain("live", tag), wanted = fakeDomain("off-record", tag);
  const { id: institutionId, name } = await core.institution.create({ data: {
    name: `Test University Live ${tag}`, identityKey: `TEST:e2e-live-${tag}`, slug: `test-university-e2e-live-${tag}`, country: "Nigeria", countryCode: "NG",
    defaultDomain: domain, discoveredDomains: [domain], isApproved: true, isActive: true, elearningEnabled: true, stage: "LIVE",
    roleDomains: { create: { role: "student", customDomain: `stu.${domain}` } } } });
  const admin = await seedUser(tag, "institution_admin", { institutionId, domain: fakeDomain("admin-mail", tag), first: "Live Admin" });
  await signIn(page, admin.email, admin.password);
  await expect(page).toHaveURL(/\/institution-admin$/);
  await page.goto("/institution-admin/email-domains");

  // Never set: saved straight away, even though the university is live and the domain isn't on its record.
  const students = page.getByLabel("Students' email domain"), lecturers = page.getByLabel("Lecturers' email domain");
  await lecturers.fill(wanted);
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(page.getByText("Email domains saved")).toBeVisible();

  // Already saved: asks first, and the current one stays.
  await students.fill(`students.${wanted}`);
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(page.getByText("Change sent for approval")).toBeVisible();
  await expect(students).toHaveValue(`stu.${domain}`);
  await expect(students).toBeDisabled();

  const boss = await seedUser(tag, "super_admin", { first: "Boss" });
  const context = await browser.newContext();
  const review = await context.newPage();
  await signIn(review, boss.email, boss.password);
  await expect(review).toHaveURL(/\/super-admin/);
  await review.goto("/super-admin/e-learning/domain-changes");
  const item = review.getByRole("listitem").filter({ hasText: name });
  await expect(item).toContainText(`students.${wanted}`);
  review.on("dialog", (dialog) => void dialog.accept());
  await item.getByRole("button", { name: "Approve" }).click();
  await expect(item).toContainText("Approved");
  await context.close();

  await page.reload();
  await expect(students).toHaveValue(`students.${wanted}`);
  await expect(students).toBeEnabled();
});
