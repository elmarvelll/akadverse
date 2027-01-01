// Staff approval (roles plan, phase 5). Lecturers sign up from the university's staff list, and being on it is the
// approval. These are for accounts from before that, which may still be waiting:
//   - uploading a staff list with their school email approves them (approveStaffOnList);
//   - the HOD can approve or reject the ones in their own department.
// A decision locks the applicant's membership row, so two reviewers acting at once can't both decide. Who decided,
// when and why is kept on the membership and in the audit log (the review history), and the applicant is emailed.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { deliverEmail, deliverEmails, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { hodDepartment, lecturerDepartments } from "@/services/e-learning/tenancy/staff-reviews";
import { staffApprovedEmail, staffRejectedEmail } from "./emails";

export interface StaffReviewer { userId: string; institutionId: string }

/** The lecturers this HOD may decide: those waiting in their own department. */
export async function listPendingStaff({ institutionId, userId }: StaffReviewer) {
  const department = await hodDepartment(institutionId, userId);
  if (!department) throw forbidden("You aren't the HOD of a department.");
  const pending = await prisma.institutionMembership.findMany({
    where: { institutionId, isActive: true, staffStatus: "PENDING", user: { role: "faculty", disabledAt: null } },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { userId: true, createdAt: true, user: { select: { firstName: true, lastName: true, email: true } } },
  });
  const departments = await lecturerDepartments(institutionId, pending.map((row) => row.userId));
  return { department, pending: pending.filter((row) => departments.get(row.userId)?.id === department.id) };
}

/** The last decisions at the school, newest first (the review history). */
export async function staffReviewHistory(reviewer: StaffReviewer, take = 50) {
  const rows = await prisma.adminActionLog.findMany({
    where: { institutionId: reviewer.institutionId, action: { in: ["STAFF_APPROVED", "STAFF_REJECTED"] } },
    orderBy: { createdAt: "desc" }, take,
    select: { id: true, action: true, adminId: true, actorRole: true, targetId: true, message: true, createdAt: true },
  });
  const people = await prisma.user.findMany({ where: { id: { in: [...new Set(rows.flatMap((row) => [row.adminId, row.targetId]))] } }, select: { id: true, firstName: true, lastName: true, email: true } });
  const name = new Map(people.map((person) => [person.id, `${person.firstName} ${person.lastName}`]));
  return rows.map((row) => ({
    id: row.id, decision: row.action === "STAFF_APPROVED" ? "approved" as const : "rejected" as const, reason: row.message, at: row.createdAt,
    applicant: name.get(row.targetId) ?? "Former account", decidedBy: name.get(row.adminId) ?? "Former account", decidedAs: row.actorRole,
  }));
}

/** { action: "approve" | "reject", reason } for one applicant. */
export async function decideStaff(reviewer: StaffReviewer, applicantId: string, body: Record<string, unknown>) {
  const action = body.action;
  if (action !== "approve" && action !== "reject") throw badRequest("Choose approve or reject.");
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (action === "reject" && (reason.length < 5 || reason.length > 500)) {
    throw badRequest("Write the reason the applicant will read (5 to 500 characters), for example: not a member of staff in this department.");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "InstitutionMembership" WHERE "userId" = ${applicantId} FOR UPDATE`;
    const membership = await tx.institutionMembership.findUnique({
      where: { userId: applicantId },
      select: { institutionId: true, isActive: true, staffStatus: true, staffDecidedById: true, institution: { select: { name: true } }, user: { select: { role: true, email: true, disabledAt: true } } },
    });
    // Another school's applicant is as unknown here as one that doesn't exist.
    if (!membership || membership.institutionId !== reviewer.institutionId || !membership.isActive || membership.user.disabledAt) throw notFound("Applicant not found.");
    const role = membership.user.role;
    if (role !== "faculty") throw notFound("Applicant not found.");
    if (membership.staffStatus !== "PENDING") throw conflict(`This sign-up was already ${membership.staffStatus === "APPROVED" ? "approved" : "rejected"}.`);

    // Who may decide, checked against the academic records as they are now.
    const [own, departments] = await Promise.all([hodDepartment(reviewer.institutionId, reviewer.userId), lecturerDepartments(reviewer.institutionId, [applicantId])]);
    if (!own || departments.get(applicantId)?.id !== own.id) throw notFound("Applicant not found.");

    const now = new Date();
    const status = action === "approve" ? "APPROVED" : "REJECTED";
    await tx.institutionMembership.update({ where: { userId: applicantId }, data: { staffStatus: status, staffDecidedAt: now, staffDecidedById: reviewer.userId, staffDecisionReason: action === "reject" ? reason : null } });
    await recordAudit(tx, {
      actorId: reviewer.userId, actorRole: "hod", institutionId: reviewer.institutionId,
      action: action === "approve" ? "STAFF_APPROVED" : "STAFF_REJECTED", targetType: "User", targetId: applicantId,
      message: action === "reject" ? reason : undefined, before: { staffStatus: "PENDING" }, after: { staffStatus: status, role, departmentId: own.id },
    });
    const email = action === "approve" ? staffApprovedEmail(membership.institution.name, role) : staffRejectedEmail(membership.institution.name, role, reason);
    const outboxId = await enqueueEmail({ dedupeKey: `staff-decision:${applicantId}`, to: membership.user.email, type: action === "approve" ? "staff_approved" : "staff_rejected", ...email }, tx);
    return { outboxId, status };
  });
  if (outcome.outboxId) await deliverEmail(outcome.outboxId).catch(() => "failed");
  return { decided: action, status: outcome.status };
}

/** Approves accounts the admin has just put on the staff list by their school email, also ones rejected before. */
export async function approveStaffOnList(admin: { userId: string; institutionId: string }, people: { userId: string; email: string; departmentId: string }[]) {
  const listed = new Map(people.map((person) => [person.userId, person]));
  const waiting = await prisma.institutionMembership.findMany({
    where: { institutionId: admin.institutionId, isActive: true, staffStatus: { in: ["PENDING", "REJECTED"] }, userId: { in: [...listed.keys()] }, user: { role: { in: ["faculty", "dapu"] }, disabledAt: null } },
    select: { userId: true, staffStatus: true, institution: { select: { name: true } }, user: { select: { email: true, role: true } } },
  });
  const outbox: string[] = [];
  for (const { userId, staffStatus, institution, user } of waiting) {
    const person = listed.get(userId)!;
    if (user.email !== person.email) continue;
    const id = await prisma.$transaction(async (tx) => {
      const now = new Date();
      // Only if nobody decided since it was read.
      const { count } = await tx.institutionMembership.updateMany({ where: { userId, staffStatus }, data: { staffStatus: "APPROVED", staffDecidedAt: now, staffDecidedById: admin.userId, staffDecisionReason: null } });
      if (!count) return null;
      await recordAudit(tx, {
        actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "STAFF_APPROVED", targetType: "User", targetId: userId,
        before: { staffStatus }, after: { staffStatus: "APPROVED", role: user.role, departmentId: person.departmentId },
      });
      return enqueueEmail({ dedupeKey: `staff-listed:${userId}:${now.getTime()}`, to: user.email, type: "staff_approved", ...staffApprovedEmail(institution.name, user.role) }, tx);
    });
    if (id) outbox.push(id);
  }
  await deliverEmails(outbox).catch(() => {});
}

/** For the waiting page: where the signed-in applicant's sign-up stands. */
export async function myStaffStatus(userId: string) {
  const membership = await prisma.institutionMembership.findUnique({
    where: { userId }, select: { staffStatus: true, staffDecisionReason: true, staffDecidedAt: true, requestedRole: true, institution: { select: { name: true } } },
  });
  if (!membership) return null;
  return { status: membership.staffStatus, reason: membership.staffStatus === "REJECTED" ? membership.staffDecisionReason : null, decidedAt: membership.staffDecidedAt, role: membership.requestedRole, university: membership.institution.name };
}
