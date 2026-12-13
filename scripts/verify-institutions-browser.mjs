// Isolated local browser acceptance: no OTP requests or real messages are sent.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
async function main() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !['127.0.0.1', 'localhost'].includes(new URL(url).hostname) || !new URL(url).pathname.includes('_test')) throw new Error('An explicitly isolated local TEST_DATABASE_URL is required.');
  process.env.DATABASE_URL = url;
  process.env.DIRECT_URL = url;
  const base = process.env.BASE_URL || 'http://localhost:3107';
  if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Local application URL required.');
  const { PrismaClient } = await import('@prisma/client');
  const bcrypt = await import('bcryptjs');
  const browserRequire = createRequire(`${process.env.BROWSER_MODULE_DIR}/package.json`);
  const { chromium } = browserRequire('playwright-core');
  const db = new PrismaClient();
  let browser;
  try {
    const email = `browser-admin-${randomUUID()}@example.test`;
    const password = `Synthetic-${randomUUID()}`;
    await db.user.create({ data: { firstName: 'Synthetic', lastName: 'Operator', email, password: await bcrypt.hash(password, 4), role: 'student', isAdmin: true } });
    browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(20000);
    await page.goto(`${base}/login`);
    await page.locator('input[type=email]').fill(email);
    await page.locator('input[type=password]').fill(password);
    await page.locator('button[type=submit]').click();
    await page.waitForURL('**/studashboard');
    await page.goto(`${base}/studashboard/admin/e-learning`);
    await page.getByRole('tab', { name: 'Discover Institutions' }).click();
    const q = page.getByRole('searchbox');
    await q.fill('Covenant');
    const card = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Covenant University', exact: true }) });
    await card.waitFor({ timeout: 45000 });
    if (await card.getByRole('button', { name: 'Approve', exact: true }).count()) {
      await card.getByRole('button', { name: 'Approve', exact: true }).click();
      await card.getByText('Already approved').waitFor();
    }
    await page.getByRole('tab', { name: 'Approved Institutions' }).click();
    await q.fill('Covenant University');
    const approved = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Covenant University', exact: true }) });
    await approved.getByRole('button', { name: 'View details / Edit' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Institutional role').selectOption('student');
    await dialog.getByLabel('Custom email domain').fill('stu.cu.edu.ng');
    await dialog.getByRole('button', { name: 'Save role domain' }).click();
    await dialog.getByText('Role domain saved.').waitFor();
    assert.match(await dialog.innerText(), /stu\.cu\.edu\.ng/);
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    const institution = await db.institution.findUniqueOrThrow({ where: { identityKey: 'NG:covenant university' }, include: { roleDomains: true } });
    await page.goto(`${base}/signup`);
    assert.equal(await page.getByLabel('Find your institution').count(), 0);
    await page.locator('#su-institution option').filter({ hasText: 'Covenant University (Nigeria)' }).waitFor({ state: 'attached' });
    await page.locator('#su-institution').selectOption(institution.id);
    await page.getByLabel('Email domain').waitFor();
    assert.equal(await page.getByLabel('Email domain').inputValue(), 'stu.cu.edu.ng');
    await page.locator('#su-role').selectOption('faculty');
    await page.waitForFunction(domain => document.querySelector('select[aria-label="Email domain"]')?.value === domain, institution.roleDomains.find(d => d.role === 'faculty')?.customDomain ?? institution.defaultDomain);
    await page.locator('#su-role').selectOption('student');
    await page.waitForFunction(() => document.querySelector('select[aria-label="Email domain"]')?.value === 'stu.cu.edu.ng');
    if (!institution.legacyWorkspaceKey) assert.equal(await page.locator('#su-college').count(), 0, 'Unisolated new institution must not show legacy academic options');
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow at ${width}`);
    }
    const anonymous = await browser.newContext();
    const denied = await anonymous.request.post(`${base}/api/admin/institutions`, { data: {} });
    assert.equal(denied.status(), 401);
    await anonymous.close();
    console.log('Passed: live HTTPS discovery, approval, domain override, institution selection, role changes, academic onboarding gate, three responsive widths, unauthorized admin API. No verification email sent.');
  } finally { if (browser) await browser.close(); await db.$disconnect(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
