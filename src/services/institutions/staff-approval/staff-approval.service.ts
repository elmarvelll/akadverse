// Staff approval (roles plan, phase 5).
//   - The institution admin approves DAPU, and lecturers only while their department has no HOD.
//   - The HOD approves lecturers in their own department.
// A decision locks the applicant's membership row, so two reviewers acting at once can't both decide. Who decided,
// when and why is kept on the membership and in the audit log (the review history), and the applicant is emailed.
// The lecturer's department and its HOD live in the E-Learning database; they are read again inside the decision,
// just before the Core write, so an admin can't approve a lecturer whose department has just got a HOD.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { deliverEmail, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { departmentHods, hodDepartment, lecturerDepartments } from "@/services/e-learning/tenancy/staff-reviews";
import { staffApprovedEmail, staffRejectedEmail } from "./emails";

export type StaffReviewer =
  | { kind: "admin"; userId: string; institutionId: string }
  | { kind: "hod"; userId: string; institutionId: string };

const STAFF_ROLES = ["faculty", "dapu"] as const;

async function pendingMemberships(institutionId: string, roles: readonly string[], userIds?: string[]) {
  return prisma.institutionMembership.findMany({
    where: { institutionId, isActive: true, staffStatus: "PENDING", user: { role: { in: roles as ("faculty" | "dapu")[] }, disabledAt: null }, ...(userIds ? { userId: { in: userIds } } : {}) },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { userId: true, createdAt: true, user: { select: { firstName: true, lastName: true, email: true, role: true } } },
  });
}

/** What a reviewer may decide now: for an admin, DAPU and lecturers in departments without a HOD; for a HOD, their department's lecturers. */
export async function listPendingStaff(reviewer: StaffReviewer) {
  if (reviewer.kind === "hod") {
    const department = await hodDepartment(reviewer.institutionId, reviewer.userId);
    if (!department) throw forbidden("You aren't the HOD of a department.");
    const pending = await pendingMemberships(reviewer.institutionId, ["faculty"]);
    const departments = await lecturerDepartments(reviewer.institutionId, pending.map((row) => row.userId));
    return { department, pending: pending.filter((row) => departments.get(row.userId)?.id === department.id).map((row) => ({ ...row, department, canDecide: true, waitingFor: null as string | null })) };
  }
  const pending = await pendingMemberships(reviewer.institutionId, STAFF_ROLES);
  const departments = await lecturerDepartments(reviewer.institutionId, pending.filter((row) => row.user.role === "faculty").map((row) => row.userId));
  const hods = await departmentHods(reviewer.institutionId, [...new Set([...departments.values()].map((item) => item.id))]);
  return {
    department: null,
    pending: pending.map((row) => {
      const department = departments.get(row.userId) ?? null;
      const hasHod = !!department && hods.has(department.id);
      return { ...row, department, canDecide: row.user.role === "dapu" || !hasHod, waitingFor: hasHod ? "the HOD of this department" : null };
    }),
  };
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
    if (role !== "faculty" && role !== "dapu") throw notFound("Applicant not found.");
    if (membership.staffStatus !== "PENDING") throw conflict(`This sign-up was already ${membership.staffStatus === "APPROVED" ? "approved" : "rejected"}.`);

    // Who may decide, checked against the academic records as they are now.
    const department = role === "faculty" ? (await lecturerDepartments(reviewer.institutionId, [applicantId])).get(applicantId) ?? null : null;
    if (reviewer.kind === "hod") {
      const own = await hodDepartment(reviewer.institutionId, reviewer.userId);
      if (!own || role !== "faculty" || department?.id !== own.id) throw notFound("Applicant not found.");
    } else if (role === "faculty") {
      if (!department) throw conflict("This lecturer has no department yet. Ask them to sign up again, choosing their department.");
      if ((await departmentHods(reviewer.institutionId, [department.id])).has(department.id)) throw conflict(`${department.name} has a HOD now, so its HOD approves this lecturer.`);
    }

    const now = new Date();
    const status = action === "approve" ? "APPROVED" : "REJECTED";
    await tx.institutionMembership.update({ where: { userId: applicantId }, data: { staffStatus: status, staffDecidedAt: now, staffDecidedById: reviewer.userId, staffDecisionReason: action === "reject" ? reason : null } });
    await recordAudit(tx, {
      actorId: reviewer.userId, actorRole: reviewer.kind === "admin" ? "institution_admin" : "hod", institutionId: reviewer.institutionId,
      action: action === "approve" ? "STAFF_APPROVED" : "STAFF_REJECTED", targetType: "User", targetId: applicantId,
      message: action === "reject" ? reason : undefined, before: { staffStatus: "PENDING" }, after: { staffStatus: status, role, departmentId: department?.id ?? null },
    });
    const email = action === "approve" ? staffApprovedEmail(membership.institution.name, role) : staffRejectedEmail(membership.institution.name, role, reason);
    const outboxId = await enqueueEmail({ dedupeKey: `staff-decision:${applicantId}`, to: membership.user.email, type: action === "approve" ? "staff_approved" : "staff_rejected", ...email }, tx);
    return { outboxId, status };
  });
  if (outcome.outboxId) await deliverEmail(outcome.outboxId).catch(() => "failed");
  return { decided: action, status: outcome.status };
}

/** For the waiting page: where the signed-in applicant's sign-up stands. */
export async function myStaffStatus(userId: string) {
  const membership = await prisma.institutionMembership.findUnique({
    where: { userId }, select: { staffStatus: true, staffDecisionReason: true, staffDecidedAt: true, requestedRole: true, institution: { select: { name: true } } },
  });
  if (!membership) return null;
  return { status: membership.staffStatus, reason: membership.staffStatus === "REJECTED" ? membership.staffDecisionReason : null, decidedAt: membership.staffDecidedAt, role: membership.requestedRole, university: membership.institution.name };
}
