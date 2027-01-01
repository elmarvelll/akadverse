// Changes to email domains that are already saved. The institution admin asks (saveDomains) and can cancel; a super
// admin approves or rejects with a reason. Only approval changes the domain new people need. People already on
// the lists or with an account are never affected: the domain is checked only when a new email goes on a list.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { deliverEmail, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { domainChangeEmail } from "@/services/institutions/onboarding/emails";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { checkDomain, DOMAIN_ROLE_LABEL, DOMAIN_ROLES, type DomainRole } from "./domains.service";

// How long a rejection stays on the admin's page.
const SHOW_REJECTED_MS = 14 * 24 * 60 * 60 * 1000;
const roleLabel = (role: string) => DOMAIN_ROLE_LABEL[role as DomainRole] ?? role;

/** Each role's latest change, when it is waiting or was recently rejected. */
export async function readDomainChanges(institutionId: string) {
  const rows = await prisma.institutionDomainChange.findMany({ where: { institutionId }, orderBy: [{ role: "asc" }, { createdAt: "desc" }], distinct: ["role"], select: { role: true, toDomain: true, status: true, decisionReason: true, decidedAt: true } });
  return Object.fromEntries(DOMAIN_ROLES.map((role) => {
    const row = rows.find((item) => item.role === role);
    const show = row?.status === "PENDING" || (row?.status === "REJECTED" && !!row.decidedAt && Date.now() - row.decidedAt.getTime() < SHOW_REJECTED_MS);
    return [role, row && show ? { status: row.status as "PENDING" | "REJECTED", domain: row.toDomain, reason: row.decisionReason } : null];
  })) as Record<DomainRole, { status: "PENDING" | "REJECTED"; domain: string; reason: string | null } | null>;
}

export async function cancelDomainChange(admin: SchoolAdmin, role: unknown) {
  if (!DOMAIN_ROLES.includes(role as DomainRole)) throw badRequest("Choose which domain change to cancel.");
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${admin.institutionId} FOR UPDATE`;
    const change = await tx.institutionDomainChange.findFirst({ where: { institutionId: admin.institutionId, role: role as DomainRole, status: "PENDING" } });
    if (!change) throw conflict("This change isn't waiting any more. Refresh the page to see what was decided.");
    await tx.institutionDomainChange.update({ where: { id: change.id }, data: { status: "CANCELLED" } });
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "DOMAIN_CHANGE_CANCELLED", targetType: "InstitutionDomainChange", targetId: change.id,
      before: { role: change.role, domain: change.fromDomain }, after: { role: change.role, domain: change.toDomain } });
  });
  return { cancelled: true };
}

export const countPendingDomainChanges = () => prisma.institutionDomainChange.count({ where: { status: "PENDING" } });

/** For the super admin: everything waiting, oldest first, and the latest decisions. */
export async function listDomainChanges() {
  const select = { id: true, role: true, fromDomain: true, toDomain: true, status: true, decisionReason: true, createdAt: true, decidedAt: true, requestedById: true, institution: { select: { name: true, stage: true } } } as const;
  const [waiting, decided] = await Promise.all([
    prisma.institutionDomainChange.findMany({ where: { status: "PENDING" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: 100, select }),
    prisma.institutionDomainChange.findMany({ where: { status: { in: ["APPROVED", "REJECTED"] } }, orderBy: [{ decidedAt: "desc" }, { id: "asc" }], take: 20, select }),
  ]);
  const people = await prisma.user.findMany({ where: { id: { in: [...waiting, ...decided].map((row) => row.requestedById) } }, select: { id: true, firstName: true, lastName: true, email: true } });
  const view = ({ requestedById, role, ...row }: (typeof waiting)[number]) => {
    const person = people.find((item) => item.id === requestedById);
    return { ...row, group: roleLabel(role), requestedBy: person ? { name: `${person.firstName} ${person.lastName}`, email: person.email } : null };
  };
  return { waiting: waiting.map(view), decided: decided.map(view) };
}

export async function decideDomainChange(actor: { id: string }, id: string, body: Record<string, unknown>) {
  const { action } = body;
  if (action !== "approve" && action !== "reject") throw badRequest("Choose approve or reject.");
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (action === "reject" && (reason.length < 10 || reason.length > 1000)) throw badRequest("Write the reason the university will read (10 to 1,000 characters), for example: this domain isn't on your official website.");
  const found = await prisma.institutionDomainChange.findUnique({ where: { id }, include: { institution: { select: { id: true, name: true, defaultDomain: true, discoveredDomains: true } } } });
  if (!found) throw notFound("Domain change not found.");
  const { institution, institutionId, role, toDomain } = found;
  // Another school may have taken the domain since it was asked for.
  if (action === "approve" && found.status === "PENDING") await checkDomain(institution, role as DomainRole, toDomain);

  const outboxId = await prisma.$transaction(async (tx) => {
    // One decision per change, even if two super admins click at once or the admin cancels.
    await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${institutionId} FOR UPDATE`;
    const { status } = await tx.institutionDomainChange.findUniqueOrThrow({ where: { id }, select: { status: true } });
    if (status !== "PENDING") throw conflict(`This change was already ${status.toLowerCase()}.`);
    const approved = action === "approve";
    await tx.institutionDomainChange.update({ where: { id }, data: { status: approved ? "APPROVED" : "REJECTED", decidedById: actor.id, decidedAt: new Date(), decisionReason: approved ? null : reason } });
    const where = { institutionId_role: { institutionId, role } };
    const before = await tx.institutionRoleDomain.findUnique({ where, select: { customDomain: true } });
    if (approved) await tx.institutionRoleDomain.upsert({ where, create: { institutionId, role, customDomain: toDomain }, update: { customDomain: toDomain } });
    await recordAudit(tx, { actorId: actor.id, actorRole: "super_admin", institutionId, action: approved ? "DOMAIN_CHANGE_APPROVED" : "DOMAIN_CHANGE_REJECTED", targetType: "InstitutionDomainChange", targetId: id,
      message: approved ? undefined : reason, before: { role, domain: before?.customDomain ?? null }, after: { role, domain: toDomain } });
    // Only while the person who asked is still an admin there.
    const requester = await tx.user.findFirst({ where: { id: found.requestedById, disabledAt: null, role: "institution_admin", institutionMembership: { is: { institutionId, isActive: true } } }, select: { email: true } });
    return requester && enqueueEmail({ dedupeKey: `domain-change:${id}`, to: requester.email, type: "domain_change_decided", ...domainChangeEmail(institution.name, roleLabel(role), toDomain, approved ? null : reason) }, tx);
  });
  if (action === "approve") invalidateInstitutionSignupCache(institutionId);
  if (outboxId) await deliverEmail(outboxId).catch(() => "failed");
  return { decided: action };
}
