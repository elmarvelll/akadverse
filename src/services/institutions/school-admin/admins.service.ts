// Managing institution admins (roles plan, phase 4). All admins of a school are equal. An admin invites another by
// email (a separate account whose login is not a school address; it gets a one-time 48-hour link to set its
// password) and removes other admins. The last active admin can never be removed: every change locks the school's
// row first, so two admins removing each other at the same moment can't both succeed.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { deliverEmail, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { hasUsedAccountLink, issueAccountLink, unusablePassword } from "@/services/institutions/onboarding/account-links";
import { adminInviteEmail } from "@/services/institutions/onboarding/emails";
import { activeAdminCount, normalizeRequestEmail } from "@/services/institutions/onboarding/request.service";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { Prisma } from "@prisma/client";

const adminWhere = (institutionId: string): Prisma.UserWhereInput => ({ role: "institution_admin", institutionMembership: { is: { institutionId } } });

export async function listAdmins(admin: SchoolAdmin) {
  const users = await prisma.user.findMany({
    where: adminWhere(admin.institutionId), orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { id: true, email: true, firstName: true, lastName: true, disabledAt: true, createdAt: true, accountLinkTokens: { where: { usedAt: { not: null } }, select: { id: true }, take: 1 } },
  });
  return users.map(({ accountLinkTokens, ...user }) => ({
    ...user, isYou: user.id === admin.userId,
    status: user.disabledAt ? "removed" as const : accountLinkTokens.length ? "active" as const : "invited" as const,
  }));
}

/** True when the address belongs to any university on AkadVerse (its domains, role domains, or a subdomain of one). */
async function isSchoolAddress(email: string) {
  const domain = email.slice(email.lastIndexOf("@") + 1);
  const parts = domain.split(".");
  // Every parent domain of the address, e.g. staff.cu.edu.ng -> staff.cu.edu.ng, cu.edu.ng, edu.ng.
  const candidates = parts.slice(0, -1).map((_, index) => parts.slice(index).join("."));
  const hit = await prisma.institution.findFirst({
    where: { OR: [{ defaultDomain: { in: candidates } }, { discoveredDomains: { hasSome: candidates } }, { roleDomains: { some: { customDomain: { in: candidates } } } }] },
    select: { id: true },
  });
  // A match on the address's own domain or any parent of it means it's that school's address or a subdomain of it.
  return !!hit;
}

function readPersonName(value: unknown, what: string, example: string) {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (name.length < 1 || name.length > 80) throw badRequest(`Enter their ${what} (1 to 80 characters), for example ${example}.`);
  return name;
}

/** Locks the school's row, then checks the acting admin is still an active admin of it. */
async function lockSchool(tx: Prisma.TransactionClient, admin: SchoolAdmin) {
  await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${admin.institutionId} FOR UPDATE`;
  const me = await tx.user.findFirst({ where: { id: admin.userId, disabledAt: null, ...adminWhere(admin.institutionId), institutionMembership: { is: { institutionId: admin.institutionId, isActive: true } } }, select: { id: true } });
  if (!me) throw forbidden("Your admin access was removed.");
}

export async function inviteAdmin(admin: SchoolAdmin, input: Record<string, unknown>) {
  const email = normalizeRequestEmail(input.email);
  const firstName = readPersonName(input.firstName, "first name", "Chidi");
  const lastName = readPersonName(input.lastName, "last name", "Eze");
  if (await isSchoolAddress(email)) throw badRequest("Use an email that isn't a university address, for example a Gmail or Outlook address. Admin accounts are separate from student and staff accounts.");
  const result = await prisma.$transaction(async (tx) => {
    await lockSchool(tx, admin);
    if (await tx.user.findUnique({ where: { email }, select: { id: true } })) throw conflict("This email already has an AkadVerse account. Admin accounts must be separate: use another email.");
    const user = await tx.user.create({ data: {
      email, firstName, lastName, password: await unusablePassword(), role: "institution_admin",
      institutionMembership: { create: { institutionId: admin.institutionId, requestedRole: "institution_admin", emailVerifiedAt: new Date() } },
    }, select: { id: true } });
    const link = await issueAccountLink(tx, user.id, "invite", admin.userId);
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_ADMIN_INVITED", targetType: "User", targetId: user.id, after: { email } });
    const outboxId = await enqueueEmail({ dedupeKey: `admin-invite:${user.id}:${Date.now()}`, to: email, type: "admin_invite", ...adminInviteEmail(admin.institution.name, link.url) }, tx);
    return { userId: user.id, outboxId, link: link.url };
  });
  if (result.outboxId) await deliverEmail(result.outboxId).catch(() => "failed");
  return { invited: result.userId, ...(process.env.NODE_ENV !== "production" ? { devLink: result.link } : {}) };
}

/** A new invite link for an admin who hasn't set a password yet; the old link stops working. */
export async function resendInvite(admin: SchoolAdmin, targetId: string) {
  const result = await prisma.$transaction(async (tx) => {
    await lockSchool(tx, admin);
    const target = await tx.user.findFirst({ where: { id: targetId, ...adminWhere(admin.institutionId) }, select: { id: true, email: true, disabledAt: true } });
    if (!target) throw notFound("Admin not found.");
    if (target.disabledAt) throw conflict("This admin was removed. Invite them again with a new email.");
    if (await hasUsedAccountLink(tx, target.id)) throw conflict("This admin has already set a password. If they forgot it, they can use \"Forgot password\" on the sign-in page.");
    const link = await issueAccountLink(tx, target.id, "invite", admin.userId);
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_ADMIN_INVITE_RESENT", targetType: "User", targetId: target.id });
    const outboxId = await enqueueEmail({ dedupeKey: `admin-invite:${target.id}:${Date.now()}`, to: target.email, type: "admin_invite", ...adminInviteEmail(admin.institution.name, link.url) }, tx);
    return { outboxId, link: link.url };
  });
  if (result.outboxId) await deliverEmail(result.outboxId).catch(() => "failed");
  return { resent: true, ...(process.env.NODE_ENV !== "production" ? { devLink: result.link } : {}) };
}

/** Removes another admin: their account is disabled and signed out. Never the last active admin, never yourself. */
export async function removeAdmin(admin: SchoolAdmin, targetId: string) {
  if (targetId === admin.userId) throw badRequest("You can't remove yourself. Ask another admin of your university to do it.");
  await prisma.$transaction(async (tx) => {
    await lockSchool(tx, admin);
    const target = await tx.user.findFirst({ where: { id: targetId, ...adminWhere(admin.institutionId) }, select: { id: true, email: true, disabledAt: true } });
    if (!target) throw notFound("Admin not found.");
    if (target.disabledAt) throw conflict("This admin was already removed.");
    if (await activeAdminCount(admin.institutionId, tx) <= 1) throw conflict("Your university must keep at least one active admin.");
    const now = new Date();
    await tx.user.update({ where: { id: target.id }, data: { disabledAt: now, sessionsRevokedAt: now } });
    await tx.institutionMembership.update({ where: { userId: target.id }, data: { isActive: false } });
    await tx.accountLinkToken.updateMany({ where: { userId: target.id, usedAt: null, expiresAt: { gt: now } }, data: { expiresAt: now } });
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_ADMIN_REMOVED", targetType: "User", targetId: target.id, before: { email: target.email, active: true }, after: { active: false } });
  });
  return { removed: targetId };
}
