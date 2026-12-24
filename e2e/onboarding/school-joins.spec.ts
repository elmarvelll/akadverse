// Browser tests 1 and 2 (roles plan):
//   1. A school asks to join, is rejected, fixes it, resends, and is approved.
//   2. The admin sets a password and completes the checklist, including a CSV upload.
// Test database only (see support.ts). The university is picked from the public directory the form uses.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { cleanUp, core, enterCode, newPassword, newTag, seedUser, signIn, setKnownCode } from "./support";

const tag = newTag();
const requesterEmail = `ict-director-${tag}@admin-mail-${tag}.test`;
const UNIVERSITY = /Bells University of Technology/i;
const pdf = (name: string) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n% test document\n%%EOF\n") });
let setPasswordLink = "";
let adminPassword = "";

test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await cleanUp(tag); });

async function superAdminPage(browser: Browser) {
  const admin = await seedUser(tag, "super_admin", { first: "Super" });
  const page = await (await browser.newContext()).newPage();
  await signIn(page, admin.email, admin.password);
  return page;
}

async function openRequest(page: Page) {
  await page.goto("/super-admin/e-learning/requests");
  await page.getByRole("link", { name: UNIVERSITY }).first().click();
  await expect(page.getByRole("heading", { name: UNIVERSITY })).toBeVisible();
}

async function confirmEmail(page: Page) {
  await page.goto("/onboard");
  await page.getByLabel("Your login email").fill(requesterEmail);
  await page.getByRole("button", { name: "Send me a code" }).click();
  await setKnownCode(requesterEmail);
  await enterCode(page, "Continue");
}

test("1. a school asks to join, is rejected, fixes it, resends and is approved", async ({ page, browser }) => {
  await confirmEmail(page);
  await page.getByLabel("Full name").fill(`Adaeze Okafor ${tag}`);
  await page.getByLabel("Job title").fill("Director, ICT Centre");
  await page.getByLabel("Phone number").fill("+234 803 123 4567");
  await page.getByLabel("University").fill("Bells Univ");
  await page.getByRole("list", { name: "Matching universities" }).getByRole("button", { name: UNIVERSITY }).first().click();
  await page.getByLabel("Staff ID number").fill("BELLS/ICT/0001");
  await page.locator("#onboard-letter").setInputFiles(pdf("letter.pdf"));
  await page.locator("#onboard-staffId").setInputFiles(pdf("staff-id.pdf"));
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible();

  const reviewer = await superAdminPage(browser);
  await openRequest(reviewer);
  await reviewer.getByLabel("Reason for rejecting").fill("The letter isn't signed by the Registrar or Vice-Chancellor.");
  await reviewer.getByRole("button", { name: "Reject" }).click();
  await expect(reviewer.getByText(/Rejected/)).toBeVisible();

  // The requester confirms their email again, sees why, fixes it and resends.
  await confirmEmail(page);
  await expect(page.getByText(/wasn.t approved: The letter isn.t signed/)).toBeVisible();
  await page.getByLabel("Staff ID number").fill("BELLS/ICT/0002");
  await page.locator("#onboard-letter").setInputFiles(pdf("signed-letter.pdf"));
  await page.locator("#onboard-staffId").setInputFiles(pdf("staff-id.pdf"));
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible();

  await openRequest(reviewer);
  await expect(reviewer.getByText(/sent 2 times/)).toBeVisible();
  for (const box of await reviewer.getByRole("checkbox").all()) await box.check();
  reviewer.once("dialog", (dialog) => void dialog.accept());
  await reviewer.getByRole("button", { name: "Approve" }).click();
  const link = reviewer.getByRole("link", { name: /set-password/ });
  await expect(link).toBeVisible();
  setPasswordLink = (await link.getAttribute("href")) ?? "";
  expect(setPasswordLink).toContain("/set-password");

  const request = await core.institutionRequest.findUniqueOrThrow({ where: { email: requesterEmail } });
  expect(request.status).toBe("APPROVED");
  const institution = await core.institution.findUniqueOrThrow({ where: { id: request.institutionId! } });
  expect(institution.stage).toBe("SETUP");
});

test("2. the admin sets a password and completes the checklist, including a CSV upload", async ({ page }) => {
  test.skip(!setPasswordLink, "Needs test 1's set-password link.");
  adminPassword = newPassword();
  await page.goto(setPasswordLink);
  await page.getByLabel("New password").fill(adminPassword);
  await page.getByLabel("Type it again").fill(adminPassword);
  await page.getByRole("button", { name: "Set password and sign in" }).click();
  await page.waitForURL(/\/institution-admin/);

  // The link works once.
  const again = await (await page.context().browser()!.newContext()).newPage();
  await again.goto(setPasswordLink);
  await expect(again.getByText(/already been used|expired|isn.t valid/i)).toBeVisible();

  const request = await core.institutionRequest.findUniqueOrThrow({ where: { email: requesterEmail } });
  const institution = await core.institution.findUniqueOrThrow({ where: { id: request.institutionId! } });
  const domain = institution.defaultDomain;
  for (const label of ["Students' email domain", "Lecturers' email domain", "DAPU's email domain"]) {
    await page.getByLabel(label).fill(label.startsWith("Students") ? `stu.${domain}` : domain);
  }
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();

  const csv = [
    "college code,college,department code,department,programme code,programme",
    `CST,College of Science ${tag},CIS,Computer Science Department,CSC,Computer Science`,
    `CST,College of Science ${tag},CIS,Computer Science Department,MIS,Management Information Systems`,
  ].join("\n");
  await page.locator('input[type="file"][accept=".csv,text/csv"]').setInputFiles({ name: "structure.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByText(/Preview: .* new/)).toBeVisible();
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByText(/Computer Science/).first()).toBeVisible();

  await page.getByLabel("Semester 1").fill("Alpha");
  await page.getByLabel("Semester 2").fill("Omega");
  await page.getByRole("button", { name: "Save semester names" }).click();
  await expect(page.getByText("Semester names saved.")).toBeVisible();

  await page.getByRole("button", { name: "Open staff sign-up" }).click();
  await page.getByRole("button", { name: "Yes, open staff sign-up" }).click();
  await expect(page.getByText(/Lecturers and DAPU can sign up/)).toBeVisible();
  expect((await core.institution.findUniqueOrThrow({ where: { id: institution.id } })).stage).toBe("STAFF_OPEN");
});
