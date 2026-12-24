// Who is told about a new staff sign-up (roles plan, phase 5): the HOD of the lecturer's department, or the
// institution admins for DAPU and for lecturers whose department has no HOD. Emails go through the outbox.
import { prisma } from "@/lib/database/prisma";
import { deliverEmails, enqueueEmail } from "@/services/marketplace/notifications/email-outbox";
import { departmentHods } from "@/services/e-learning/tenancy/staff-reviews";
import { staffWaitingEmail } from "./emails";

export async function notifyStaffReviewers(institutionId: string, applicantId: string, role: string, departmentId: string | null) {
  const [institution, applicant] = await Promise.all([
    prisma.institution.findUnique({ where: { id: institutionId }, select: { name: true } }),
    prisma.user.findUnique({ where: { id: applicantId }, select: { firstName: true, lastName: true } }),
  ]);
  if (!institution || !applicant) return;
  const hodId = role === "faculty" && departmentId ? (await departmentHods(institutionId, [departmentId])).get(departmentId) : undefined;
  const reviewers = hodId
    ? await prisma.user.findMany({ where: { id: hodId, disabledAt: null }, select: { id: true, email: true } })
    : await prisma.user.findMany({ where: { role: "institution_admin", disabledAt: null, institutionMembership: { is: { institutionId, isActive: true } } }, select: { id: true, email: true } });
  const where = hodId ? "/hod/e-learning/staff" : "/institution-admin#staff";
  const ids = await Promise.all(reviewers.map((reviewer) => enqueueEmail({
    dedupeKey: `staff-waiting:${applicantId}:${reviewer.id}`, to: reviewer.email, type: "staff_waiting",
    ...staffWaitingEmail(institution.name, `${applicant.firstName} ${applicant.lastName}`, role, where),
  })));
  await deliverEmails(ids);
}
