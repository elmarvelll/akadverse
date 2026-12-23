// src/services/institutions/onboarding/request.service.ts
//
// The public side of a university's request to join (todo/roles-and-onboarding.md, HOW A UNIVERSITY JOINS):
//   1. startRequest      — email a code to the future admin's login email (a DRAFT request holds it).
//   2. verifyRequestCode — confirm the code; the caller then gets a signed requester cookie.
//   3. documentUploadUrl — a one-time upload link for the letter, staff ID or NUC licence (private bucket).
//   4. submitRequest     — check everything and send the request for review (REQUESTED).
// A REJECTED request can be opened again the same way, fixed and sent again. No account exists until a super
// admin approves it (review.service.ts).

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, tooManyRequests } from "@/lib/service-error";
import { generateOtp, hashOtp, otpMatches } from "@/services/auth/signup-otp/otp";
import { directoryDataset, type DirectoryInstitution } from "@/services/institutions/directory";
import { createSignedUploadUrl, ensureBucket, getObjectSize, removeObject } from "@/lib/storage/supabase-storage";
import { deliverEmail, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { notifyAdmins } from "@/services/marketplace/notifications/notification.service";
import {
  DOCUMENT_KINDS, DOCUMENT_MAX_BYTES, DOCUMENT_TYPES, MAX_NEW_REQUESTS_PER_HOUR, REQUEST_CODE_COOLDOWN_MS, REQUEST_CODE_MAX_ATTEMPTS,
  REQUEST_CODE_TTL_MS, REQUEST_CODES_PER_DAY, onboardingBucket, type DocumentKind,
} from "@/services/institutions/onboarding/config";
import { requestCodeEmail, requestReceivedEmail } from "@/services/institutions/onboarding/emails";

export type Directory = () => Promise<DirectoryInstitution[]>;

export function normalizeRequestEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) throw badRequest("Enter a valid email address, for example ada.obi@gmail.com.");
  return email;
}
const domainOf = (email: string) => email.slice(email.lastIndexOf("@") + 1);
const within = (domain: string, root: string) => domain === root || domain.endsWith(`.${root}`);

/** Sends (or re-sends) the email code. Same answer whether or not a request exists for the email. */
export async function startRequest(emailInput: unknown) {
  const email = normalizeRequestEmail(emailInput);
  const now = new Date();
  let row = await prisma.institutionRequest.findUnique({ where: { email } });
  if (!row) {
    const recent = await prisma.institutionRequest.count({ where: { createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) } } });
    if (recent >= MAX_NEW_REQUESTS_PER_HOUR) throw tooManyRequests("We're receiving a lot of requests right now. Please try again in an hour.");
    try {
      row = await prisma.institutionRequest.create({ data: { email } });
    } catch (error) {
      if ((error as { code?: string }).code !== "P2002") throw error;
      row = await prisma.institutionRequest.findUniqueOrThrow({ where: { email } });
    }
  }
  if (row.otpLastSentAt) {
    const wait = row.otpLastSentAt.getTime() + REQUEST_CODE_COOLDOWN_MS - now.getTime();
    if (wait > 0) throw tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before asking for another code.`);
  }
  const sameDay = row.otpLastSentAt && now.getTime() - row.otpLastSentAt.getTime() < 24 * 60 * 60 * 1000;
  const issued = sameDay ? row.codesIssued + 1 : 1;
  if (issued > REQUEST_CODES_PER_DAY) throw tooManyRequests("Too many codes for this email today. Please try again tomorrow.");
  const code = generateOtp();
  await prisma.institutionRequest.update({ where: { id: row.id }, data: {
    otpHash: hashOtp(code, email), otpExpiresAt: new Date(now.getTime() + REQUEST_CODE_TTL_MS), otpAttempts: 0, otpLastSentAt: now, codesIssued: issued,
  } });
  const outboxId = await enqueueEmail({ dedupeKey: `onboarding-code:${row.id}:${now.getTime()}`, to: email, type: "onboarding_code", ...requestCodeEmail(code) });
  if (outboxId) await deliverEmail(outboxId).catch(() => "failed");
  if (process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY) console.warn(`[dev] onboarding code for ${email}: ${code}`);
  return { expiresInSeconds: REQUEST_CODE_TTL_MS / 1000, resendAfterSeconds: REQUEST_CODE_COOLDOWN_MS / 1000 };
}

/** Confirms the code. Returns the request's ID for the requester cookie. */
export async function verifyRequestCode(emailInput: unknown, codeInput: unknown) {
  const email = normalizeRequestEmail(emailInput);
  const code = typeof codeInput === "string" ? codeInput.replace(/\s+/g, "") : "";
  if (!/^\d{6}$/.test(code)) throw badRequest("Enter the 6-digit code from the email.");
  const row = await prisma.institutionRequest.findUnique({ where: { email } });
  if (!row?.otpHash || !row.otpExpiresAt) throw badRequest("Ask for a new code, then enter it here.");
  if (row.otpExpiresAt <= new Date()) throw badRequest("That code has expired. Ask for a new one.");
  if (row.otpAttempts >= REQUEST_CODE_MAX_ATTEMPTS) throw badRequest("Too many wrong codes. Ask for a new one.");
  if (!otpMatches(code, email, row.otpHash)) {
    await prisma.institutionRequest.update({ where: { id: row.id }, data: { otpAttempts: { increment: 1 } } });
    throw badRequest("That code isn't right. Check the email and try again.");
  }
  // Only one use per code: clear it in the same update that checks it is still the one we matched.
  const used = await prisma.institutionRequest.updateMany({ where: { id: row.id, otpHash: row.otpHash }, data: { otpHash: null, otpExpiresAt: null, otpAttempts: 0, emailVerifiedAt: new Date() } });
  if (used.count !== 1) throw badRequest("Ask for a new code, then enter it here.");
  return row.id;
}

/** What the requester sees: their answers so far, what's uploaded, and any decision. */
export async function requestView(id: string) {
  const row = await prisma.institutionRequest.findUnique({ where: { id } });
  if (!row?.emailVerifiedAt) return null;
  return {
    status: row.status, email: row.email, fullName: row.fullName, jobTitle: row.jobTitle, phone: row.phone, staffId: row.staffId,
    directoryKey: row.directoryKey, universityName: row.universityName, isPrivate: row.isPrivate,
    documents: { letter: !!row.letterPath, staffId: !!row.staffIdPath, nucLicence: !!row.nucLicencePath },
    decisionReason: row.status === "REJECTED" ? row.decisionReason : null, submittedAt: row.submittedAt,
  };
}

async function editableRequest(id: string) {
  const row = await prisma.institutionRequest.findUnique({ where: { id } });
  if (!row?.emailVerifiedAt) throw badRequest("Confirm your email again to continue.");
  if (row.status === "REQUESTED") throw conflict("Your request is being reviewed. We'll email you with the decision.");
  if (row.status === "APPROVED") throw conflict("This request was approved. Check your email for the link to set your password.");
  return row;
}

let bucketReady: Promise<unknown> | undefined;
function ensureOnboardingBucket() {
  bucketReady ??= ensureBucket(onboardingBucket(), DOCUMENT_MAX_BYTES, Object.keys(DOCUMENT_TYPES)).catch((error) => { bucketReady = undefined; throw error; });
  return bucketReady;
}

const kindLabel: Record<DocumentKind, string> = { letter: "official letter", staffId: "staff ID card", nucLicence: "NUC licence" };

/** A one-time upload link for one document. The file goes straight to private storage. */
export async function documentUploadUrl(id: string, input: Record<string, unknown>) {
  await editableRequest(id);
  const kind = input.kind as DocumentKind;
  if (!DOCUMENT_KINDS.includes(kind)) throw badRequest("Choose which document you're uploading.");
  const mimeType = String(input.mimeType ?? "");
  const extension = DOCUMENT_TYPES[mimeType as keyof typeof DOCUMENT_TYPES];
  if (!extension) throw badRequest(`Upload the ${kindLabel[kind]} as a PDF, JPG or PNG.`);
  const size = Number(input.size);
  if (!Number.isSafeInteger(size) || size <= 0) throw badRequest(`The ${kindLabel[kind]} file is empty. Choose the file again.`);
  if (size > DOCUMENT_MAX_BYTES) throw badRequest(`The ${kindLabel[kind]} is larger than 5 MB. Scan it at a lower resolution or save it as a smaller PDF.`);
  await ensureOnboardingBucket();
  return createSignedUploadUrl(onboardingBucket(), `${id}/${kind}-${randomUUID()}.${extension}`);
}

function text(value: unknown, label: string, example: string, min = 2, max = 120) {
  const result = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (result.length < min || result.length > max) throw badRequest(`Enter your ${label} (${min} to ${max} characters), for example ${example}.`);
  return result;
}

async function checkedDocument(id: string, kind: DocumentKind, value: unknown, required: boolean) {
  if (value === undefined || value === null || value === "") {
    if (required) throw badRequest(`Upload the ${kindLabel[kind]}.`);
    return null;
  }
  const path = String(value);
  const extension = path.slice(path.lastIndexOf(".") + 1);
  if (!path.startsWith(`${id}/${kind}-`) || path.includes("..") || !Object.values(DOCUMENT_TYPES).includes(extension as never)) throw badRequest(`Upload the ${kindLabel[kind]} again.`);
  const size = await getObjectSize(onboardingBucket(), path);
  if (size === null) throw badRequest(`The ${kindLabel[kind]} didn't finish uploading. Upload it again.`);
  if (size > DOCUMENT_MAX_BYTES) {
    await removeObject(onboardingBucket(), path).catch(() => {});
    throw badRequest(`The ${kindLabel[kind]} is larger than 5 MB. Upload a smaller file.`);
  }
  return path;
}

/** Checks the whole form and sends it for review. */
export async function submitRequest(id: string, input: Record<string, unknown>, directory: Directory = directoryDataset) {
  const row = await editableRequest(id);
  const fullName = text(input.fullName, "full name", "Adaeze Okafor", 3);
  const jobTitle = text(input.jobTitle, "job title", "Director, ICT Centre");
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  if (!/^\+?[0-9][0-9 ()-]{6,19}$/.test(phone)) throw badRequest("Enter a phone number we can call, for example +234 803 123 4567.");
  const staffId = text(input.staffId, "staff ID number", "CU/ICT/0042", 1, 60);
  const isPrivate = input.isPrivate === true;
  const entry = typeof input.directoryKey === "string" ? (await directory()).find((item) => item.key === input.directoryKey) : undefined;
  if (!entry) throw badRequest("Choose your university from the list. If it isn't there, it can't join yet.");

  // The admin's login is a separate account and must not be a school address.
  const domain = domainOf(row.email);
  const schoolDomains = new Set(entry.domains);
  const institutions = await prisma.institution.findMany({ where: { OR: [{ identityKey: entry.key }, { defaultDomain: domain }, { discoveredDomains: { has: domain } }] }, select: { defaultDomain: true, discoveredDomains: true } });
  for (const item of institutions) for (const value of [item.defaultDomain, ...item.discoveredDomains]) schoolDomains.add(value);
  const roleDomains = await prisma.institutionRoleDomain.findMany({ select: { customDomain: true } });
  if ([...schoolDomains, ...roleDomains.map((item) => item.customDomain)].some((root) => within(domain, root))) {
    throw conflict("Use an email that isn't a university address for the admin account, for example a Gmail or Outlook address. School addresses are for students and staff.");
  }
  if (await prisma.user.findUnique({ where: { email: row.email }, select: { id: true } })) {
    throw conflict("This email already has an AkadVerse account. The admin account must be separate: start again with another email.");
  }
  const existing = await prisma.institution.findUnique({ where: { identityKey: entry.key }, select: { id: true } });
  if (existing && await activeAdminCount(existing.id) > 0) throw conflict("This university already has an admin on AkadVerse. Ask them to invite you.");
  const other = await prisma.institutionRequest.findFirst({ where: { directoryKey: entry.key, status: "REQUESTED", id: { not: id } }, select: { id: true } });
  if (other) throw conflict("A request for this university is already being reviewed. We'll contact the person who sent it.");

  const documents = (input.documents && typeof input.documents === "object" ? input.documents : {}) as Record<string, unknown>;
  const letterPath = await checkedDocument(id, "letter", documents.letter ?? row.letterPath, true);
  const staffIdPath = await checkedDocument(id, "staffId", documents.staffId ?? row.staffIdPath, true);
  const nucLicencePath = await checkedDocument(id, "nucLicence", documents.nucLicence ?? (isPrivate ? row.nucLicencePath : null), isPrivate);

  const updated = await prisma.institutionRequest.updateMany({
    where: { id, status: { in: ["DRAFT", "REJECTED"] } },
    data: { status: "REQUESTED", fullName, jobTitle, phone, staffId, directoryKey: entry.key, universityName: entry.name, isPrivate,
      letterPath, staffIdPath, nucLicencePath, submittedAt: new Date(), submissions: { increment: 1 }, decisionReason: null, checks: Prisma.DbNull, reviewedAt: null, reviewedById: null },
  });
  if (updated.count !== 1) throw conflict("Your request is being reviewed. We'll email you with the decision.");
  // Files replaced by this submission are no longer needed.
  for (const old of [row.letterPath, row.staffIdPath, row.nucLicencePath]) {
    if (old && ![letterPath, staffIdPath, nucLicencePath].includes(old)) await removeObject(onboardingBucket(), old).catch(() => {});
  }
  await notifyAdmins({ type: "institution-request", title: "New university request", message: `${entry.name} asked to join AkadVerse.`, targetUrl: `/super-admin/e-learning/requests/${id}` }).catch(() => {});
  const outboxId = await enqueueEmail({ dedupeKey: `onboarding-received:${id}:${row.submissions + 1}`, to: row.email, type: "onboarding_received", ...requestReceivedEmail(entry.name) });
  if (outboxId) await deliverEmail(outboxId).catch(() => "failed");
  return requestView(id);
}

/** Active institution admins of a school (not disabled, membership active). */
export async function activeAdminCount(institutionId: string, db: Pick<typeof prisma, "user"> = prisma) {
  return db.user.count({ where: { role: "institution_admin", disabledAt: null, institutionMembership: { is: { institutionId, isActive: true } } } });
}
