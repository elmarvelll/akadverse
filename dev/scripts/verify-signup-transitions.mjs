// UI-only acceptance. All API responses are intercepted; no database or email calls.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const requireBrowser = createRequire(`${process.env.BROWSER_MODULE_DIR}/package.json`);
const { chromium } = requireBrowser('playwright-core');
const base = process.env.BASE_URL || 'http://localhost:3108';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('A local application URL is required.');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const state = { failList: false, failConfig: false, failOptions: false, slowStudent: false };
const rows = [{ id: 'a', name: 'Approved University A', country: 'Nigeria' }, ...Array.from({ length: 50 }, (_, i) => ({ id: `extra-${i}`, name: `Approved Example ${i}`, country: 'Nigeria' })), { id: 'b', name: 'Approved University B', country: 'Nigeria' }];
const options = { cacheable: true, academicAvailable: true, colleges: [{ id: 'college-a', code: 'CoE', name: 'Example College' }], departments: [{ id: 'department-a', collegeId: 'college-a', name: 'Example Department' }], programmes: [{ id: 'programme-a', departmentId: 'department-a', code: 'EEE', name: 'Example Programme' }], levels: [{ value: 300, label: '300 Level' }], studentDomain: 'students.a.edu.ng' };
let browser;
const checks = [];
const configReads = new Map();
let optionsReads = 0;
try {
  browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, colorScheme: 'light' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    const reply = async (body, status = 200, wait = 0) => {
      if (wait) await delay(wait);
      try { await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }); }
      catch (error) { if (!route.request().failure() && !page.isClosed()) throw error; }
    };
    if (url.pathname === '/api/auth/session') return reply({});
    if (url.pathname === '/api/auth/_log') { errors.push('Unexpected auth-client error'); return reply({}); }
    if (url.pathname === '/api/auth/providers') return reply({});
    if (url.pathname === '/api/signup/institutions') {
      const id = url.searchParams.get('id');
      if (id) {
        configReads.set(id, (configReads.get(id) || 0) + 1);
        return reply(state.failConfig ? { error: 'Synthetic configuration failure' } : { id, name: 'Approved university', defaultDomain: `staff.${id}.edu.ng`, roleDomains: { student: `students.${id}.edu.ng` }, academicAvailable: id === 'a' }, state.failConfig ? 503 : 200, state.slowStudent && id === 'a' ? 1200 : 450);
      }
      const pageNumber = Number(url.searchParams.get('page') ?? 1);
      const start = (pageNumber - 1) * 50;
      return reply(state.failList ? { error: 'Synthetic list failure' } : { institutions: rows.slice(start, start + 50), hasMore: start + 50 < rows.length }, state.failList ? 503 : 200, 300);
    }
    if (url.pathname === '/api/signup/student/options') {
      optionsReads++;
      const id = url.searchParams.get('institutionId');
      return reply(state.failOptions ? { error: 'Synthetic academic failure' } : id === 'a' ? options : { colleges: [], departments: [], programmes: [], levels: [], studentDomain: 'students.b.edu.ng', academicAvailable: false, cacheable: false }, state.failOptions ? 503 : 200, 750);
    }
    if (url.pathname === '/api/signup/student/start') {
      assert.equal(route.request().postDataJSON().institutionId, 'a');
      return reply({ pendingId: 'synthetic-otp-only', email: 'synthetic@students.a.edu.ng', mode: 'create', resendAfterSeconds: 60 }, 200, 700);
    }
    throw new Error(`Unexpected API request: ${url.pathname}`);
  });
  // The shared dropdown (src/components/dropdown.tsx) is a button that opens a listbox, not a <select>.
  const choose = async (id, value) => { await page.locator(`#${id}:enabled`).click(); await page.locator(`#${id}-list [data-value="${value}"]`).click(); };
  const institutionsReady = async () => {
    await page.locator('#su-institution:enabled').click();
    await page.locator('#su-institution-list [data-value="b"]').waitFor({ state: 'attached' });
    await page.keyboard.press('Escape');
  };
  const domainIs = domain => page.waitForFunction(value => [...document.querySelectorAll('[data-testid="email-domain"]')].at(-1)?.textContent === `@${value}`, domain);
  const studentReady = () => page.locator('[data-testid="student-form"] #su-first').waitFor();

  await page.goto(`${base}/signup`);
  assert.equal(await page.getByLabel('Find your institution').count(), 0);
  assert.equal(await page.getByRole('searchbox').count(), 0);
  await institutionsReady();
  checks.push('approved dropdown only, including choices beyond the first page');

  await choose('su-institution', 'a');
  await page.getByTestId('signup-form-loading').waitFor();
  assert.equal(await page.locator('[data-testid="student-form"]').count(), 0);
  await page.getByText('Loading your academic options…', { exact: true }).waitFor();
  await studentReady(); await domainIs('students.a.edu.ng');
  checks.push('institution and academic loading stages before showing the student form');

  await choose('su-role', 'faculty');
  assert.equal(configReads.get('a'), 1);
  assert.equal(optionsReads, 1);
  await page.locator('[data-testid="staff-form"]').waitFor(); await domainIs('staff.a.edu.ng');
  assert.equal(await page.locator('#su-programme').count(), 0);
  checks.push('staff options load before the form can be submitted');

  const readsBefore = optionsReads;
  await choose('su-role', 'student'); await studentReady();
  await choose('su-role', 'faculty'); await domainIs('staff.a.edu.ng');
  assert.equal(configReads.get('a'), 1); assert.equal(optionsReads, readsBefore);
  checks.push('role changes reuse configuration and academic options without network requests');

  state.slowStudent = true;
  await page.getByRole('button', { name: 'Refresh institution settings', exact: true }).click();
  await choose('su-institution', 'b'); await domainIs('staff.b.edu.ng');
  await delay(1400); await domainIs('staff.b.edu.ng'); state.slowStudent = false;
  assert.equal(await page.locator('#su-college').count(), 0);
  await choose('su-role', 'student'); await studentReady(); await domainIs('students.b.edu.ng');
  assert.equal(await page.locator('#su-college').count(), 0);
  checks.push('late shared requests cannot replace a newer institution selection');

  await choose('su-institution', 'a'); await studentReady();
  state.failConfig = true;
  await page.getByRole('button', { name: 'Refresh institution settings', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: "We couldn't prepare signup" }).waitFor();
  state.failConfig = false;
  await choose('su-role', 'faculty'); await domainIs('staff.a.edu.ng');
  await page.locator('[data-testid="staff-form"]').waitFor();
  await choose('su-role', 'student'); await studentReady();
  assert.equal(await page.locator('[role="alert"]:not(#__next-route-announcer__)').count(), 0);
  state.failOptions = true;
  await page.getByRole('button', { name: 'Refresh institution settings', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: "We couldn't load your signup options" }).waitFor();
  state.failOptions = false;
  await page.getByRole('button', { name: 'Try again', exact: true }).click(); await studentReady();
  checks.push('manual refresh and failed configuration/options requests recover through retry');

  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.locator('#su-first').fill('Synthetic');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow at ${width}`);
  }
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.screenshot({ path: '/tmp/akadverse-signup-mobile.png', fullPage: true, animations: 'disabled' });
  checks.push('responsive form without overflow at three viewport widths');

  await page.locator('#su-last').fill('Test');
  await page.locator('#su-email').fill('synthetic');
  await choose('su-college', 'college-a');
  await choose('su-department', 'department-a');
  await choose('su-programme', 'programme-a');
  await choose('su-level', '300');
  await page.locator('#su-matric').fill('SYNTHETIC-123');
  await page.locator('input[type="password"]').fill('Synthetic-test-123');
  await page.getByRole('button', { name: 'Send verification code', exact: true }).click();
  await page.getByRole('button', { name: 'Sending code…', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Change my details', exact: true }).waitFor();
  checks.push('submission progress transitions into the existing OTP step using a mocked response');

  state.failList = true;
  await page.reload();
  await page.getByRole('alert').filter({ hasText: "couldn't load the approved institutions" }).waitFor();
  state.failList = false;
  await page.getByRole('button', { name: 'Try again', exact: true }).click();
  await institutionsReady();
  checks.push('approved-list loading errors recover without a page reload');

  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await choose('su-institution', 'a');
  const loading = page.getByTestId('signup-form-loading'); await loading.waitFor();
  assert.equal(await loading.locator('svg').evaluate(svg => getComputedStyle(svg).animationName), 'none');
  await studentReady();
  await page.screenshot({ path: '/tmp/akadverse-signup-mobile-dark.png', fullPage: true, animations: 'disabled' });
  checks.push('reduced-motion preference and dark-mode rendering');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ passed: checks.length, checks, realEmailSent: false, databaseAccess: false }, null, 2));
} finally { if (browser) await browser.close(); }
