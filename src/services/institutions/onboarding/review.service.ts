// src/services/institutions/onboarding/review.service.ts
//
// The super admin's side of university requests (roles plan, phase 3). A super admin checks every request by
// hand, including phoning the number on the school's official website, ticks what they checked, then approves
// or rejects with a reason. Approving creates (or, for a school already here such as Covenant, reuses) the
// institution in the SETUP stage, an institution admin account with no usable password, and a one-time
// "set your password" link. The staff ID file is deleted after either decision. Every decision is audited.

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { createSignedDownloadUrl, removeObject } from "@/lib/storage/supabase-storage";
import { recordAudit } from "@/services/audit/record-audit";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { deliverEmail, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { directoryDataset } from "@/services/institutions/directory";
import { DOCUMENT_LINK_SECONDS, onboardingBucket } from "@/services/institutions/onboarding/config";
import { issueAccountLink, unusablePassword } from "@/services/institutions/onboarding/account-links";
import { activeAdminCount, type Directory } from "@/services/institutions/onboarding/request.service";
import { requestApprovedEmail, requestRejectedEmail } from "@/services/institutions/onboarding/emails";

const STATUSES = ["REQUESTED", "REJECTED", "APPROVED"] as const;
export type ReviewStatus = (typeof STATUSES)[number];
export const CHECK_KEYS = ["phoned", "letter", "staffId", "nucLicence", "notSchoolEmail"] as const;
type Checks = Partial<Record<(typeof CHECK_KEYS)[number], boolean>>;
const publicFields = {
  id: true, status: true, email: true, firstName: true, lastName: true, jobTitle: true, phone: true, staffId: true, directoryKey: true, universityName: true,
  isPrivate: true, website: true, countryCode: true, address: true, city: true, state: true, checks: true, decisionReason: true, reviewedById: true, reviewedAt: true, submittedAt: true, submissions: true, institutionId: true, adminUserId: true,
} satisfies Prisma.InstitutionRequestSelect;

export async function listRequests(status: unknown) {
  const chosen = STATUSES.includes(status as ReviewStatus) ? (status as ReviewStatus) : "REQUESTED";
  const [rows, counts] = await Promise.all([
    prisma.institutionRequest.findMany({ where: { status: chosen }, orderBy: [{ submittedAt: "asc" }, { id: "asc" }], take: 100, select: publicFields }),
    prisma.institutionRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  return { status: chosen, requests: rows, counts: Object.fromEntries(counts.map((item) => [item.status, item._count._all])) };
}

const extension = (path: string) => path.slice(path.lastIndexOf(".") + 1);
async function documentLink(path: string | null, name: string): Promise<{ url: string; name: string } | null> {
  if (!path) return null;
  const url = await createSignedDownloadUrl(onboardingBucket(), path, null, DOCUMENT_LINK_SECONDS).catch(() => null);
  return url ? { url, name: `${name}.${extension(path)}` } : null;
}

/** One request, with short-lived links to its documents and the university's official websites to phone. */
export async function requestDetail(id: string, directory: Directory = directoryDataset) {
  const row = await prisma.institutionRequest.findUnique({ where: { id }, select: { ...publicFields, logoPath: true, letterPath: true, staffIdPath: true, nucLicencePath: true } });
  if (!row || row.status === "DRAFT") throw notFound("Request not found.");
  const entry = row.directoryKey ? (await directory().catch(() => [])).find((item) => item.key === row.directoryKey) : undefined;
  const institution = row.directoryKey ? await prisma.institution.findUnique({ where: { identityKey: row.directoryKey }, select: { id: true, name: true, stage: true, isApproved: true } }) : null;
  // Storage paths stay on the server; reviewers get 60-second links instead.
  const { logoPath, letterPath, staffIdPath, nucLicencePath, ...rest } = row;
  const [logo, letter, staffIdCard, nucLicence] = await Promise.all([
    documentLink(logoPath, "logo"), documentLink(letterPath, "official-letter"), documentLink(staffIdPath, "staff-id"), documentLink(nucLicencePath, "nuc-licence"),
  ]);
  return { ...rest, documents: { logo, letter, staffId: staffIdCard, nucLicence }, websites: entry?.websites ?? [], domains: entry?.domains ?? [], existingInstitution: institution };
}

function readChecks(value: unknown): Checks {
  const input = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(CHECK_KEYS.map((key) => [key, input[key] === true]));
}

type Actor = { id: string };

/** Approves or rejects a REQUESTED request. Returns the set-password link in development only. */
export async function decideRequest(actor: Actor, id: string, body: Record<string, unknown>, directory: Directory = directoryDataset) {
  const action = body.action;
  if (action !== "approve" && action !== "reject") throw badRequest("Choose approve or reject.");
  const checks = readChecks(body.checks);
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  let entry: Awaited<ReturnType<Directory>>[number] | undefined;
  if (action === "reject") {
    if (reason.length < 10 || reason.length > 1000) throw badRequest("Write the reason the requester will read (10 to 1,000 characters), for example: the letter isn't signed by the Registrar.");
  } else {
    const draft = await prisma.institutionRequest.findUnique({ where: { id }, select: { directoryKey: true, isPrivate: true } });
    if (!draft) throw notFound("Request not found.");
    const missing = CHECK_KEYS.filter((key) => !checks[key] && (key !== "nucLicence" || draft.isPrivate));
    if (missing.length) throw badRequest("Tick every check before approving: phone call to the official number, the letter, the staff ID, the NUC licence for a private university, and that the login email isn't a school address.");
    entry = (await directory()).find((item) => item.key === draft.directoryKey);
    if (!entry) throw conflict("This university is no longer in the directory. It can't be approved.");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    // One decision per request, even if two super admins click at once.
    await tx.$queryRaw`SELECT "id" FROM "InstitutionRequest" WHERE "id" = ${id} FOR UPDATE`;
    const row = await tx.institutionRequest.findUnique({ where: { id } });
    if (!row || row.status === "DRAFT") throw notFound("Request not found.");
    if (row.status !== "REQUESTED") throw conflict(`This request was already ${row.status.toLowerCase()}.`);
    const now = new Date();
    if (action === "reject") {
      await tx.institutionRequest.update({ where: { id }, data: { status: "REJECTED", decisionReason: reason, checks, reviewedById: actor.id, reviewedAt: now, staffIdPath: null } });
      await recordAudit(tx, { actorId: actor.id, actorRole: "super_admin", action: "INSTITUTION_REQUEST_REJECTED", targetType: "InstitutionRequest", targetId: id,
        message: reason, before: { status: row.status }, after: { status: "REJECTED", checks } });
      const outboxId = await enqueueEmail({ dedupeKey: `onboarding-rejected:${id}:${row.submissions}`, to: row.email, type: "onboarding_rejected", ...requestRejectedEmail(row.universityName ?? "your university", reason) }, tx);
      return { staffIdPath: row.staffIdPath, outboxId, link: null, institutionId: null as string | null };
    }

    if (await tx.user.findUnique({ where: { email: row.email }, select: { id: true } })) throw conflict("This login email now belongs to another account. Reject the request and ask for a different email.");
    const school = entry!;
    let institution = await tx.institution.findUnique({ where: { identityKey: school.key } });
    if (institution && await activeAdminCount(institution.id, tx) > 0) throw conflict("This university already has an active institution admin.");
    const before = institution ? { stage: institution.stage, isApproved: institution.isApproved } : null;
    if (!institution) {
      const slug = `${school.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 140)}-${school.countryCode.toLowerCase()}`;
      institution = await tx.institution.create({ data: {
        name: school.name, identityKey: school.key, slug, country: school.country, countryCode: school.countryCode, website: school.websites[0] ?? (row.website || null), logoPath: row.logoPath,
        defaultDomain: school.domains[0], discoveredDomains: school.domains, isApproved: true, approvedAt: now, approvedByUserId: actor.id,
        stage: "SETUP", elearningEnabled: true, productivityEnabled: true, marketplaceEnabled: false,
      } });
    } else if (!institution.isApproved) {
      // A school already here keeps its stage (Covenant stays LIVE, so its users keep working).
      institution = await tx.institution.update({ where: { id: institution.id }, data: { isApproved: true, approvedAt: now, approvedByUserId: actor.id } });
    }
    const user = await tx.user.create({ data: {
      firstName: row.firstName, lastName: row.lastName, email: row.email, password: await unusablePassword(), role: "institution_admin",
      institutionMembership: { create: { institutionId: institution.id, requestedRole: "institution_admin", emailVerifiedAt: row.emailVerifiedAt ?? now } },
    }, select: { id: true } });
    const link = await issueAccountLink(tx, user.id, "set-password", actor.id);
    await tx.institutionRequest.update({ where: { id }, data: { status: "APPROVED", checks, reviewedById: actor.id, reviewedAt: now, institutionId: institution.id, adminUserId: user.id, staffIdPath: null, decisionReason: null } });
    await recordAudit(tx, { actorId: actor.id, actorRole: "super_admin", institutionId: institution.id, action: "INSTITUTION_REQUEST_APPROVED", targetType: "InstitutionRequest", targetId: id,
      before: { status: row.status, institution: before }, after: { status: "APPROVED", checks, institutionId: institution.id, stage: institution.stage, adminUserId: user.id } });
    const outboxId = await enqueueEmail({ dedupeKey: `onboarding-approved:${id}`, to: row.email, type: "onboarding_approved", ...requestApprovedEmail(institution.name, link.url) }, tx);
    return { staffIdPath: row.staffIdPath, outboxId, link: link.url, institutionId: institution.id };
  });

  // After the decision: the staff ID file is no longer needed, and the email goes out (retried by the outbox if it fails).
  if (outcome.staffIdPath) await removeObject(onboardingBucket(), outcome.staffIdPath).catch(() => console.warn("[onboarding] staff ID file left for cleanup", { id }));
  if (outcome.institutionId) invalidateInstitutionSignupCache(outcome.institutionId);
  if (outcome.outboxId) await deliverEmail(outcome.outboxId).catch(() => "failed");
  return { decided: action, ...(process.env.NODE_ENV !== "production" && outcome.link ? { devLink: outcome.link } : {}) };
}

/** A new set-password link for an approved request's admin (the old one stops working). */
export async function resendSetPasswordLink(actor: Actor, id: string) {
  const result = await prisma.$transaction(async (tx) => {
    const row = await tx.institutionRequest.findUnique({ where: { id }, select: { status: true, adminUserId: true, institutionId: true, email: true, universityName: true } });
    if (!row || row.status !== "APPROVED" || !row.adminUserId) throw notFound("Approved request not found.");
    const user = await tx.user.findUnique({ where: { id: row.adminUserId }, select: { disabledAt: true, email: true } });
    if (!user || user.disabledAt) throw conflict("This admin account is disabled.");
    const link = await issueAccountLink(tx, row.adminUserId, "set-password", actor.id);
    await recordAudit(tx, { actorId: actor.id, actorRole: "super_admin", institutionId: row.institutionId, action: "SET_PASSWORD_LINK_RESENT", targetType: "User", targetId: row.adminUserId });
    const outboxId = await enqueueEmail({ dedupeKey: `onboarding-link:${row.adminUserId}:${Date.now()}`, to: user.email, type: "onboarding_link", ...requestApprovedEmail(row.universityName ?? "your university", link.url) }, tx);
    return { outboxId, link: link.url };
  });
  if (result.outboxId) await deliverEmail(result.outboxId).catch(() => "failed");
  return { resent: true, ...(process.env.NODE_ENV !== "production" ? { devLink: result.link } : {}) };
}
