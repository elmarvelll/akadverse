// Browser tests 1 and 2 (roles plan):
//   1. A school asks to join, is rejected, fixes it, resends, and is approved.
//   2. The admin sets a password and completes the checklist, including a CSV upload.
// Test database only (see support.ts). The university is picked from the public directory the form uses.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { cleanUp, core, enterCode, newPassword, newTag, seedUser, signIn, setKnownCode, setKnownAccountLink } from "./support";

const tag = newTag();
const requesterEmail = `ict-director-${tag}@admin-mail-${tag}.test`;
const UNIVERSITY = /Bells University of Technology/i;
const pdf = (name: string) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n% test document\n%%EOF\n") });
const logo = { name: "logo.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64") };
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
  await page.getByLabel("Email address").fill(requesterEmail);
  await page.getByRole("button", { name: "Send me a code" }).click();
  await setKnownCode(requesterEmail);
  await enterCode(page, "Continue");
}

test("1. a school asks to join, is rejected, fixes it, resends and is approved", async ({ page, browser }) => {
  await confirmEmail(page);
  await page.getByRole("textbox", { name: "School name" }).fill("Bells Univ");
  await page.getByRole("list", { name: "Matching universities" }).getByRole("button", { name: UNIVERSITY }).first().click();
  // The website is theirs to type; choosing a school doesn't fill it in.
  await expect(page.getByLabel("Website")).toHaveValue("");
  await page.getByLabel("Website").fill("bellsuniversity.edu.ng");
  // The country list can be searched, also by a name it isn't listed under.
  const country = page.locator("#onboard-country");
  await expect(country).toContainText("Nigeria");
  for (const [typed, name] of [["ivory", "Côte d’Ivoire"], ["nigeria", "Nigeria"]]) {
    await country.click();
    await page.getByRole("combobox", { name: "Search" }).fill(typed);
    await expect(page.getByRole("option")).toHaveText([name]);
    await page.keyboard.press("Enter");
    await expect(country).toContainText(name);
  }
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your university's address.")).toBeVisible();
  // The logo is optional: nothing asked for it above.
  await page.locator("#onboard-logo").setInputFiles(logo);
  await page.getByRole("textbox", { name: "Address" }).fill("Km 8 Idiroko Road");
  await page.getByLabel("City").fill("Ota");
  await page.getByLabel("State").fill("Ogun");
  await page.getByRole("switch", { name: "Private university" }).check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Personal information" })).toBeVisible();
  // Finished steps are saved: closing the page and coming back opens the first unfinished one, with the answers kept.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Personal information" })).toBeVisible();
  await page.getByRole("button", { name: "Institution details" }).click();
  await expect(page.getByLabel("City")).toHaveValue("Ota");
  await expect(page.getByText(UNIVERSITY)).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("First name").fill("Adaeze");
  await page.getByLabel("Last name").fill(`Okafor ${tag}`);
  await page.getByLabel("Job title").fill("Director, ICT Centre");
  await page.getByLabel("Staff ID number").fill("BELLS/ICT/0001");
  // The number starts with the school's country code, and a number typed the local way gets it too.
  const phone = page.getByRole("textbox", { name: "Phone number" });
  await expect(phone).toHaveValue("+234 ");
  await page.getByRole("combobox", { name: "Country code" }).click();
  await page.getByRole("combobox", { name: "Search" }).fill("233");
  await page.keyboard.press("Enter");
  await expect(phone).toHaveValue("+233 ");
  await phone.fill("+234 0803 123 4567");
  await phone.blur();
  await expect(phone).toHaveValue("+234 803 123 4567");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.locator("#onboard-staffId").setInputFiles(pdf("staff-id.pdf"));
  await page.locator("#onboard-letter").setInputFiles(pdf("letter.pdf"));
  await page.locator("#onboard-nucLicence").setInputFiles(pdf("nuc.pdf"));
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent successfully" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to log in" })).toHaveAttribute("href", "/login");
  // Once it's sent, /onboard starts again, for another school.
  await page.goto("/onboard");
  await expect(page.getByLabel("Email address")).toHaveValue("");

  const reviewer = await superAdminPage(browser);
  await openRequest(reviewer);
  await reviewer.getByLabel("Reason for rejecting").fill("The letter isn't signed by the Registrar or Vice-Chancellor.");
  await reviewer.getByRole("button", { name: "Reject" }).click();
  await expect(reviewer.getByText(/Rejected/)).toBeVisible();

  // The requester comes back in the same browser (email already confirmed), sees why, fixes it and resends.
  await page.goto("/onboard");
  await expect(page.getByText(/wasn.t approved: The letter isn.t signed/)).toBeVisible();
  await page.getByRole("button", { name: "Personal information" }).click();
  await page.getByLabel("Staff ID number").fill("BELLS/ICT/0002");
  await page.getByRole("button", { name: "Document uploads" }).click();
  await page.locator("#onboard-letter").setInputFiles(pdf("signed-letter.pdf"));
  await page.locator("#onboard-staffId").setInputFiles(pdf("staff-id.pdf"));
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent successfully" })).toBeVisible();

  await openRequest(reviewer);
  await expect(reviewer.getByText(/sent 2 times/)).toBeVisible();
  for (const box of await reviewer.getByRole("checkbox").all()) await box.check();
  reviewer.once("dialog", (dialog) => void dialog.accept());
  await reviewer.getByRole("button", { name: "Approve" }).click();
  await expect(reviewer.getByText("Approved. The admin was emailed a set-password link.", { exact: true })).toBeVisible();
  if (process.env.E2E_PRODUCTION_BUILD === "1") {
    await expect(reviewer.getByRole("link", { name: /set-password/ })).toHaveCount(0);
    setPasswordLink = await setKnownAccountLink(requesterEmail);
  } else {
    const link = reviewer.getByRole("link", { name: /set-password/ });
    await expect(link).toBeVisible();
    setPasswordLink = (await link.getAttribute("href")) ?? "";
  }
  expect(setPasswordLink).toContain("/set-password");

  // Approved: /onboard starts again at the first step, and says this email is taken.
  await page.goto("/onboard");
  await page.getByLabel("Email address").fill(requesterEmail);
  await expect(page.getByText("This email is already in use.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send me a code" })).toBeDisabled();
  await page.getByLabel("Email address").fill(`another-${requesterEmail}`);
  await expect(page.getByText("This email can be used.")).toBeAttached();
  await expect(page.getByRole("button", { name: "Send me a code" })).toBeEnabled();

  const request = await core.institutionRequest.findUniqueOrThrow({ where: { email: requesterEmail } });
  expect(request.status).toBe("APPROVED");
  const institution = await core.institution.findUniqueOrThrow({ where: { id: request.institutionId! } });
  expect(institution.stage).toBe("SETUP");
});

test("leaving through Back to sign in asks first, then clears the draft", async ({ page }) => {
  const email = `leaver-${tag}@admin-mail-${tag}.test`;
  await page.goto("/onboard");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Send me a code" }).click();
  await setKnownCode(email);
  await enterCode(page, "Continue");
  await expect(page.getByRole("heading", { name: "Institution details" })).toBeVisible();
  const leave = page.getByRole("button", { name: "Back to sign in" });
  const dialog = page.getByRole("dialog", { name: "Back to sign in?" });
  await leave.click();
  await expect(dialog.getByText("All the data you've entered will be cleared.")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  expect(await core.institutionRequest.count({ where: { email } })).toBe(1);
  await leave.click();
  await dialog.getByRole("button", { name: "Clear and leave" }).click();
  await page.waitForURL(/\/login/);
  expect(await core.institutionRequest.count({ where: { email } })).toBe(0);
  await page.goto("/onboard");
  await expect(page.getByLabel("Email address")).toHaveValue("");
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
  // The overview starts empty and links to each setup step.
  await expect(page.getByText(/0 of 5 done/)).toBeVisible();
  await page.getByRole("link", { name: "Add domains" }).click();
  for (const label of ["Students' email domain", "Lecturers' email domain", "DAPU's email domain"]) {
    await page.getByLabel(label).fill(label.startsWith("Students") ? `stu.${domain}` : domain);
  }
  await page.getByRole("button", { name: "Save email domains" }).click();
  await expect(page.getByText("Email domains saved")).toBeVisible();
  // Going back shows the step as done, not a cached copy from before.
  await page.goBack();
  await expect(page.getByText(/1 of 5 done/)).toBeVisible();
  await page.getByRole("link", { name: "Colleges & departments" }).click();

  const csv = [
    "college code,college,department code,department,programme code,programme",
    `CST,College of Science ${tag},CIS,Computer Science Department,CSC,Computer Science`,
    `CST,College of Science ${tag},CIS,Computer Science Department,MIS,Management Information Systems`,
  ].join("\n");
  await page.locator('input[type="file"][accept=".csv,text/csv"]').setInputFiles({ name: "structure.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByText(/Preview: .* new/)).toBeVisible();
  await page.getByRole("button", { name: "Save all rows" }).click();
  await expect(page.getByText(/Computer Science/).first()).toBeVisible();

  await page.getByRole("link", { name: "Semesters", exact: true }).click();
  await page.getByLabel("Semester 1", { exact: true }).fill("Alpha");
  await page.getByLabel("Semester 2", { exact: true }).fill("Omega");
  await page.getByRole("button", { name: "Save semester names" }).click();
  await expect(page.getByText("Semester names saved")).toBeVisible();

  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page.getByText("Everything is set up.")).toBeVisible();
  await page.getByRole("button", { name: "Open staff sign-up" }).click();
  await page.getByRole("button", { name: "Yes, open staff sign-up" }).click();
  await expect(page.getByText(/Lecturers and DAPU can sign up/)).toBeVisible();
  expect((await core.institution.findUniqueOrThrow({ where: { id: institution.id } })).stage).toBe("STAFF_OPEN");
});
