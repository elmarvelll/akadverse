import "@tests/helpers/env";
import { after, before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { DirectoryInstitution } from "@/services/institutions/directory";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";

// Private storage and email are faked: uploads are a map of path -> size, and emails are captured instead of sent.
const stored = new Map<string, number>();
const removed: string[] = [];
mock.module("@/lib/storage/supabase-storage", {
  namedExports: {
    createSignedUploadUrl: async (_bucket: string, path: string) => ({ uploadUrl: `https://storage.akadverse.test/upload/${path}`, path }),
    getObjectSize: async (_bucket: string, path: string) => stored.get(path) ?? null,
    removeObject: async (_bucket: string, path: string) => { removed.push(path); stored.delete(path); },
    createSignedDownloadUrl: async (_bucket: string, path: string) => `https://storage.akadverse.test/download/${path}`,
    ensureBucket: async () => {},
  },
});
const emails: { to: string; type: string; subject: string; html: string }[] = [];
mock.module("@/services/marketplace/notifications/email-outbox", {
  namedExports: {
    MAX_EMAIL_ATTEMPTS: 8,
    enqueueEmail: async (email: { to: string; type: string; subject: string; html: string }) => { emails.push(email); return `outbox-${emails.length}`; },
    deliverEmail: async () => "sent",
    deliverEmails: async () => {},
    nextRetryDelayMs: () => 1000,
    runEmailRetrySweep: async () => ({}),
  },
});

// Next's cache tags only exist inside a request; the sign-up cache is tested on its own.
const invalidated: (string | undefined)[] = [];
mock.module("@/lib/cache/institutions/invalidation.server", { namedExports: { invalidateInstitutionSignupCache: (id?: string) => { invalidated.push(id); } } });

let service: typeof import("@/services/institutions/onboarding/request.service");
let review: typeof import("@/services/institutions/onboarding/review.service");
let links: typeof import("@/services/institutions/onboarding/account-links");
before(async () => {
  service = await import("@/services/institutions/onboarding/request.service");
  review = await import("@/services/institutions/onboarding/review.service");
  links = await import("@/services/institutions/onboarding/account-links");
});

const tag = testTag();
const schoolDomain = testDomain("school", tag);
const school = (label: string, overrides: Partial<DirectoryInstitution> = {}): DirectoryInstitution => ({
  key: `TEST:school-${label}-${tag}`, name: `Test School ${label} ${tag}`, country: "Nigeria", countryCode: "NG",
  domains: [testDomain(`school-${label}`, tag)], websites: [`https://school-${label}-${tag}.test`], ...overrides,
});
const schoolA = school("a", { domains: [schoolDomain] });
const schoolB = school("b");
const schoolC = school("c");
const directory = async () => [schoolA, schoolB, schoolC];
const actor = { id: `super-admin-${tag}` };
const allChecks = { phoned: true, letter: true, staffId: true, nucLicence: true, notSchoolEmail: true };

beforeEach(() => { emails.length = 0; removed.length = 0; });
after(async () => {
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

function codeFrom(to: string) {
  const email = [...emails].reverse().find((item) => item.to === to && item.type === "onboarding_code");
  assert.ok(email, `no code email for ${to}`);
  const code = /(\d{6})<\/p>/.exec(email.html)?.[1];
  assert.ok(code, "the code email holds a 6-digit code");
  return code;
}
/** Starts a request and confirms the email; returns the request ID. */
async function verifiedRequest(email: string) {
  await service.startRequest(email);
  return service.verifyRequestCode(email, codeFrom(email));
}
/** Fakes a finished upload for one document and returns its path. */
async function upload(id: string, kind: "letter" | "staffId" | "nucLicence", size = 200_000, mimeType = "application/pdf") {
  const { path } = await service.documentUploadUrl(id, { kind, mimeType, size }) as { path: string };
  stored.set(path, size);
  return path;
}
const form = (directoryKey: string, documents: Record<string, string>, extra: Record<string, unknown> = {}) => ({
  fullName: "Adaeze Okafor", jobTitle: "Director, ICT Centre", phone: "+234 803 123 4567", staffId: "TS/ICT/0042", directoryKey, documents, ...extra,
});
async function submitted(email: string, entry: DirectoryInstitution, list: () => Promise<DirectoryInstitution[]> = directory) {
  const id = await verifiedRequest(email);
  await service.submitRequest(id, form(entry.key, { letter: await upload(id, "letter"), staffId: await upload(id, "staffId") }), list);
  return id;
}

it("emails a code, refuses a wrong one, accepts the right one once, and enforces the resend cooldown", async () => {
  const email = `Code-${tag}@Example.test`;
  await service.startRequest(email);
  const normalized = email.toLowerCase();
  const code = codeFrom(normalized);
  const subject = emails.find((item) => item.to === normalized)!.subject;
  assert.ok(!subject.includes(code), "the code is never in the subject");
  await assert.rejects(service.startRequest(email), /wait/);
  const wrong = code === "000000" ? "111111" : "000000";
  await assert.rejects(service.verifyRequestCode(email, wrong), /isn't right/);
  const id = await service.verifyRequestCode(email, code);
  assert.ok(id);
  await assert.rejects(service.verifyRequestCode(email, code), /new code/);
  const row = await prisma.institutionRequest.findUniqueOrThrow({ where: { id } });
  assert.equal(row.status, "DRAFT");
  assert.ok(row.emailVerifiedAt);
  assert.notEqual(row.otpHash, code);
});

it("locks the code after five wrong attempts", async () => {
  const email = `attempts-${tag}@example.test`;
  await service.startRequest(email);
  const code = codeFrom(email);
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++) await assert.rejects(service.verifyRequestCode(email, wrong));
  await assert.rejects(service.verifyRequestCode(email, code), /Too many wrong codes/);
});

it("refuses documents of the wrong type or over 5 MB, and paths from another request", async () => {
  const id = await verifiedRequest(`docs-${tag}@example.test`);
  await assert.rejects(service.documentUploadUrl(id, { kind: "letter", mimeType: "application/msword", size: 1000 }), /PDF, JPG or PNG/);
  await assert.rejects(service.documentUploadUrl(id, { kind: "letter", mimeType: "application/pdf", size: 5 * 1024 * 1024 + 1 }), /larger than 5 MB/);
  await assert.rejects(service.documentUploadUrl(id, { kind: "passport", mimeType: "application/pdf", size: 1000 }), /Choose which document/);
  const other = await verifiedRequest(`docs-other-${tag}@example.test`);
  const foreign = await upload(other, "letter");
  await assert.rejects(service.submitRequest(id, form(schoolC.key, { letter: foreign, staffId: await upload(id, "staffId") }), directory), /letter again/);
  // A file that grew past the limit after its upload link was issued is deleted and refused.
  const big = await upload(id, "letter");
  stored.set(big, 6 * 1024 * 1024);
  await assert.rejects(service.submitRequest(id, form(schoolC.key, { letter: big, staffId: await upload(id, "staffId") }), directory), /larger than 5 MB/);
  assert.ok(removed.includes(big));
  // A path that was never uploaded.
  await assert.rejects(service.submitRequest(id, form(schoolC.key, { letter: `${id}/letter-missing.pdf`, staffId: await upload(id, "staffId") }), directory), /didn't finish uploading/);
});

it("refuses a school email as the admin login, a university not in the directory, and a private school without its NUC licence", async () => {
  const schoolEmailId = await verifiedRequest(`ict-${tag}@${schoolDomain}`);
  await assert.rejects(service.submitRequest(schoolEmailId, form(schoolA.key, { letter: await upload(schoolEmailId, "letter"), staffId: await upload(schoolEmailId, "staffId") }), directory), /isn't a university address/);
  const subdomainId = await verifiedRequest(`ict-${tag}@staff.${schoolDomain}`);
  await assert.rejects(service.submitRequest(subdomainId, form(schoolA.key, { letter: await upload(subdomainId, "letter"), staffId: await upload(subdomainId, "staffId") }), directory), /isn't a university address/);

  const id = await verifiedRequest(`checks-${tag}@example.test`);
  const documents = { letter: await upload(id, "letter"), staffId: await upload(id, "staffId") };
  await assert.rejects(service.submitRequest(id, form("TEST:not-listed", documents), directory), /Choose your university from the list/);
  await assert.rejects(service.submitRequest(id, form(schoolC.key, documents, { isPrivate: true }), directory), /NUC licence/);
  await assert.rejects(service.submitRequest(id, form(schoolC.key, documents, { phone: "call me" }), directory), /phone number/);
  assert.equal((await prisma.institutionRequest.findUniqueOrThrow({ where: { id } })).status, "DRAFT");
});

it("refuses an email that already has an account, and a university that already has an admin", async () => {
  const email = `taken-${tag}@example.test`;
  await prisma.user.create({ data: { email, firstName: "Taken", lastName: "Account", password: "unusable", role: "student" } });
  const id = await verifiedRequest(email);
  await assert.rejects(service.submitRequest(id, form(schoolC.key, { letter: await upload(id, "letter"), staffId: await upload(id, "staffId") }), directory), /already has an AkadVerse account/);

  const withAdmin = await createTestInstitution(tag, "with-admin");
  await prisma.user.create({ data: { email: `admin-existing-${tag}@example.test`, firstName: "Existing", lastName: "Admin", password: "unusable", role: "institution_admin",
    institutionMembership: { create: { institutionId: withAdmin.id, requestedRole: "institution_admin", emailVerifiedAt: new Date() } } } });
  const entry = school("with-admin", { key: withAdmin.identityKey });
  const second = await verifiedRequest(`second-admin-${tag}@example.test`);
  await assert.rejects(service.submitRequest(second, form(entry.key, { letter: await upload(second, "letter"), staffId: await upload(second, "staffId") }), async () => [entry]), /already has an admin/);
});

it("only one open request per university", async () => {
  const entry = school("dup");
  const list = async () => [entry];
  const first = await verifiedRequest(`dup-1-${tag}@example.test`);
  await service.submitRequest(first, form(entry.key, { letter: await upload(first, "letter"), staffId: await upload(first, "staffId") }), list);
  const second = await verifiedRequest(`dup-2-${tag}@example.test`);
  await assert.rejects(service.submitRequest(second, form(entry.key, { letter: await upload(second, "letter"), staffId: await upload(second, "staffId") }), list), /already being reviewed/);
  // The sent request can't be edited while it is reviewed.
  await assert.rejects(service.documentUploadUrl(first, { kind: "letter", mimeType: "application/pdf", size: 1000 }), /being reviewed/);
});

it("reject needs a reason; the requester fixes the request, sends it again, and it is approved", async () => {
  const email = `cycle-${tag}@example.test`;
  const id = await submitted(email, schoolB);
  assert.ok(emails.some((item) => item.to === email && item.type === "onboarding_received"));
  const staffIdFile = (await prisma.institutionRequest.findUniqueOrThrow({ where: { id } })).staffIdPath!;

  await assert.rejects(review.decideRequest(actor, id, { action: "reject", reason: "no" }, directory), /reason/);
  await review.decideRequest(actor, id, { action: "reject", reason: "The letter isn't signed by the Registrar.", checks: { phoned: true } }, directory);
  let row = await prisma.institutionRequest.findUniqueOrThrow({ where: { id } });
  assert.equal(row.status, "REJECTED");
  assert.equal(row.reviewedById, actor.id);
  assert.equal(row.staffIdPath, null);
  assert.ok(removed.includes(staffIdFile), "the staff ID file is deleted after the decision");
  assert.ok(emails.some((item) => item.to === email && item.type === "onboarding_rejected" && item.html.includes("Registrar")));
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: id, action: "INSTITUTION_REQUEST_REJECTED" } }), 1);
  // A second decision on the same request is refused.
  await assert.rejects(review.decideRequest(actor, id, { action: "reject", reason: "Rejected a second time." }, directory), /already rejected/);

  // The requester confirms their email again, sees the reason, fixes the letter and sends it again.
  await prisma.institutionRequest.update({ where: { id }, data: { otpLastSentAt: new Date(Date.now() - 120_000) } });
  const reopened = await verifiedRequest(email);
  assert.equal(reopened, id);
  const view = await service.requestView(id);
  assert.equal(view?.status, "REJECTED");
  assert.match(view?.decisionReason ?? "", /Registrar/);
  await service.submitRequest(id, form(schoolB.key, { letter: await upload(id, "letter"), staffId: await upload(id, "staffId") }), directory);
  row = await prisma.institutionRequest.findUniqueOrThrow({ where: { id } });
  assert.equal(row.status, "REQUESTED");
  assert.equal(row.submissions, 2);
  assert.equal(row.decisionReason, null);

  await assert.rejects(review.decideRequest(actor, id, { action: "approve", checks: { phoned: true } }, directory), /Tick every check/);
  const decision = await review.decideRequest(actor, id, { action: "approve", checks: allChecks }, directory);
  assert.ok(decision.devLink, "outside production the set-password link is returned for testing");

  row = await prisma.institutionRequest.findUniqueOrThrow({ where: { id } });
  assert.equal(row.status, "APPROVED");
  const institution = await prisma.institution.findUniqueOrThrow({ where: { id: row.institutionId! } });
  assert.equal(institution.identityKey, schoolB.key);
  assert.equal(institution.stage, "SETUP");
  assert.equal(institution.elearningEnabled, true);
  assert.equal(institution.productivityEnabled, true);
  assert.equal(institution.marketplaceEnabled, false);
  assert.ok(invalidated.includes(institution.id), "the sign-up lists are refreshed");
  const admin = await prisma.user.findUniqueOrThrow({ where: { id: row.adminUserId! }, include: { institutionMembership: true } });
  assert.equal(admin.email, email);
  assert.equal(admin.role, "institution_admin");
  assert.equal(admin.institutionMembership?.institutionId, institution.id);
  assert.equal(await prisma.accountLinkToken.count({ where: { userId: admin.id, purpose: "set-password", usedAt: null } }), 1);
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: id, action: "INSTITUTION_REQUEST_APPROVED", institutionId: institution.id } }), 1);
  const approved = emails.find((item) => item.to === email && item.type === "onboarding_approved");
  assert.ok(approved?.html.includes("/set-password?token="));
  assert.ok(!approved!.subject.includes("token"));

  // The admin sets a password with the link; the link then stops working.
  const token = new URL(decision.devLink!).searchParams.get("token")!;
  await links.consumeAccountLink(token, "a-strong-test-passphrase");
  await assert.rejects(links.consumeAccountLink(token, "another-test-passphrase"), /invalid or has expired/);

  // Resending gives a fresh link and retires the old one.
  const resent = await review.resendSetPasswordLink(actor, id);
  assert.ok(resent.devLink);
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: admin.id, action: "SET_PASSWORD_LINK_RESENT" } }), 1);
});

it("two super admins deciding at once: exactly one decision wins", async () => {
  const id = await submitted(`race-${tag}@example.test`, schoolC);
  const results = await Promise.allSettled([
    review.decideRequest(actor, id, { action: "approve", checks: allChecks }, directory),
    review.decideRequest({ id: `other-admin-${tag}` }, id, { action: "reject", reason: "Rejected by the other reviewer." }, directory),
  ]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  const row = await prisma.institutionRequest.findUniqueOrThrow({ where: { id } });
  assert.ok(row.status === "APPROVED" || row.status === "REJECTED");
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: id, action: { in: ["INSTITUTION_REQUEST_APPROVED", "INSTITUTION_REQUEST_REJECTED"] } } }), 1);
  assert.equal(await prisma.user.count({ where: { email: `race-${tag}@example.test` } }), row.status === "APPROVED" ? 1 : 0);
});

it("approving a school that is already here keeps its stage and switches", async () => {
  const existing = await createTestInstitution(tag, "existing", { stage: "LIVE", isApproved: false, marketplaceEnabled: true });
  const entry = school("existing", { key: existing.identityKey });
  const list = async () => [entry];
  const id = await verifiedRequest(`existing-${tag}@example.test`);
  await service.submitRequest(id, form(entry.key, { letter: await upload(id, "letter"), staffId: await upload(id, "staffId") }), list);
  await review.decideRequest(actor, id, { action: "approve", checks: allChecks }, list);
  const after = await prisma.institution.findUniqueOrThrow({ where: { id: existing.id } });
  assert.equal(after.stage, "LIVE");
  assert.equal(after.isApproved, true);
  assert.equal(after.marketplaceEnabled, true);
  assert.equal((await prisma.institutionRequest.findUniqueOrThrow({ where: { id } })).institutionId, existing.id);
});

it("lists requests by status and shows reviewers short-lived document links", async () => {
  const entry = school("detail");
  const id = await submitted(`detail-${tag}@example.test`, entry, async () => [entry]);
  const list = await review.listRequests("REQUESTED");
  assert.ok(list.requests.some((item) => item.id === id));
  const detail = await review.requestDetail(id, async () => [entry]);
  assert.match(detail.documents.letter?.url ?? "", /^https:\/\/storage\.akadverse\.test\/download\//);
  assert.deepEqual(detail.websites, entry.websites);
  assert.ok(!JSON.stringify(detail).includes("letterPath"), "storage paths are never sent to the browser");
});
