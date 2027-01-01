import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
let configReads = 0, optionReads = 0, unowned = false;
let facultyDomain = "staff.test";
mock.module("@/lib/http/axios", { defaultExport: { get: async (path: string, { params }: { params: { id?: string; institutionId?: string } }) => {
  if (path === "/signup/institutions") { configReads++; return { data: { id: params.id, name: "University", defaultDomain: "university.test", roleDomains: { student: "students.test", faculty: facultyDomain }, academicAvailable: true } }; }
  optionReads++; return { data: { colleges: [], departments: [], programmes: [], levels: [], studentDomain: "students.test", academicAvailable: true, cacheable: !unowned } };
} } });
let browser: typeof import("@/lib/cache/institutions/browser");
before(async () => { browser = await import("@/lib/cache/institutions/browser"); });
it("shares concurrent settings requests but reads domain changes on the next selection", async () => {
  const before = configReads;
  const pending = browser.getInstitutionConfiguration("a");
  const shared = browser.getInstitutionConfiguration("a");
  assert.equal(pending, shared);
  const config = await pending;
  assert.equal(config.roleDomains.student, "students.test"); assert.equal(config.roleDomains.faculty, "staff.test");
  assert.equal(config.roleDomains.hod ?? config.defaultDomain, "university.test");
  facultyDomain = "covenantuniversity.edu.ng";
  assert.equal((await browser.getInstitutionConfiguration("a")).roleDomains.faculty, facultyDomain);
  assert.equal(configReads - before, 2);
});
it("shares owned options between student/staff consumers and clears rejected signup data", async () => {
  await browser.getInstitutionSignupOptions("a"); await browser.getInstitutionSignupOptions("a"); assert.equal(optionReads, 1);
  browser.clearRejectedSignupCache({ isAxiosError: true, response: { status: 403 } }, "a");
  assert.equal(browser.peekInstitutionConfiguration("a"), undefined); assert.equal(browser.peekInstitutionSignupOptions("a"), undefined);
  assert.equal(browser.peekInstitutionConfiguration("b"), undefined);
});
it("does not cache the current unowned academic fallback", async () => {
  unowned = true;
  const before = optionReads;
  await browser.getInstitutionSignupOptions("unowned"); await browser.getInstitutionSignupOptions("unowned");
  assert.equal(optionReads - before, 2); assert.equal(browser.peekInstitutionSignupOptions("unowned"), undefined);
});
