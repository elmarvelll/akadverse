// Editing and deleting one lecturer on the university's list. The same checks as an upload (staff-csv.ts). Someone who has
// signed up gets the corrected details on their account too, and deleting them closes it: they are signed out and can't
// sign in, but their courses, materials and results stay. Uploading them again opens it again (staff-import.service.ts).
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { liveAdvising } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import { renameAccounts, signupDomain } from "./list-import";
import { checkStaff } from "./staff-csv";
import { sentence } from "./student-csv";

async function findStaff(admin: SchoolAdmin, id: string) {
  const staff = await admin.db.staffRecord.findFirst({ where: { id } });
  if (!staff) throw notFound("This lecturer is no longer on your list.");
  return staff;
}
const fullName = (row: { firstName: string; lastName: string }) => `${row.firstName} ${row.lastName}`;

/** What the edit form needs: the lecturer as saved, and the departments to choose from. */
export async function getStaffForEdit(admin: SchoolAdmin, id: string) {
  const staff = await findStaff(admin, id);
  const [departments, domain, account] = await Promise.all([
    admin.db.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }), signupDomain(admin.institutionId, "faculty"),
    staff.userId ? prisma.user.findUnique({ where: { id: staff.userId }, select: { email: true } }) : null,
  ]);
  return {
    staff: { firstName: staff.firstName, lastName: staff.lastName, otherNames: staff.otherNames ?? "", email: account?.email ?? staff.email ?? "", staffId: staff.staffId, departmentId: staff.departmentId },
    signedUp: !!staff.userId, domain, departments,
  };
}
export type StaffForEdit = Awaited<ReturnType<typeof getStaffForEdit>>;

/** What ties them to a department or to others' work. Read under a lock that appointing a HOD, DAPU or level adviser waits for. */
async function responsibilities(tx: AcademicTransaction, institutionId: string, userId: string) {
  await tx.$queryRaw`SELECT "id" FROM "FacultyProfile" WHERE "userId" = ${userId} AND "institutionId" = ${institutionId} FOR UPDATE`;
  const [hod, dapu, advising, profile] = await Promise.all([
    tx.hodProfile.findUnique({ where: { userId }, select: { departmentId: true, department: { select: { name: true } } } }),
    tx.dapuProfile.findUnique({ where: { userId }, select: { id: true } }),
    tx.levelAdvisorAssignment.findFirst({ where: liveAdvising(userId), select: { level: true, programme: { select: { name: true } } } }),
    tx.facultyProfile.findUnique({ where: { userId }, select: { departmentId: true, isLevelAdviser: true } }),
  ]);
  return { hod, dapu, advising, profile };
}

export async function updateStaff(admin: SchoolAdmin, id: string, input: Record<string, unknown>) {
  const current = await findStaff(admin, id);
  const text = (key: string) => typeof input[key] === "string" ? input[key].trim().replace(/\s+/g, " ") : "";
  const department = await admin.db.department.findFirst({ where: { id: text("departmentId") }, select: { id: true, name: true } });
  if (!department) throw badRequest("Choose a department.");
  // The account's email is the one they sign in with, so it doesn't change here once they have signed up. A saved email
  // that stays the same is fine even if the university has changed its domain since; a new one must be on the domain.
  const sameEmail = !!current.email && text("email").toLowerCase() === current.email;
  const { row, problems } = checkStaff({ firstName: text("firstName"), lastName: text("lastName"), otherNames: text("otherNames"), email: text("email"), staffId: text("staffId"), department: department.name },
    current.userId || sameEmail ? null : await signupDomain(admin.institutionId, "faculty"));
  if (problems.length) throw badRequest(sentence(problems));
  const email = current.userId ? current.email : row.email;
  const data = { firstName: row.firstName, lastName: row.lastName, otherNames: row.otherNames, email, staffId: row.staffId, departmentId: department.id };

  const other = await admin.db.staffRecord.findFirst({ where: { id: { not: id }, OR: [{ staffId: row.staffId }, ...(email ? [{ email }] : [])] } });
  if (other) throw conflict(`${email && other.email === email ? `School email ${email}` : `Staff ID ${row.staffId}`} already belongs to ${fullName(other)}.`);
  const { userId } = current;
  try {
    await admin.db.$transaction(async (tx) => {
      if (userId) {
        const { hod, advising, profile } = await responsibilities(tx, admin.institutionId, userId);
        const role = hod && hod.departmentId !== department.id ? "the HOD" : (advising || profile?.isLevelAdviser) && profile?.departmentId !== department.id ? "a level adviser" : null;
        if (role) throw conflict(`${fullName(current)} is ${role} in their department. That has to end before they move to ${department.name}.`);
      }
      // They may have signed up, or been deleted, since the form opened.
      const saved = await tx.staffRecord.updateMany({ where: { id, userId }, data });
      if (saved.count !== 1) throw conflict("This lecturer changed while you were editing. Close this and open it again.");
      if (userId) await tx.facultyProfile.updateMany({ where: { userId }, data: { staffId: row.staffId, departmentId: department.id } });
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("That school email or staff ID is already used by another lecturer.");
    throw error;
  }
  await renameAccounts([{ userId, data }]);
  const changed = (Object.keys(data) as (keyof typeof data)[]).filter((key) => current[key] !== data[key]);
  if (changed.length) await auditAcademicChange(admin, { action: "STAFF_EDITED", targetType: "StaffRecord", targetId: id, before: { name: fullName(current) }, after: { name: fullName(data), changed } });
  return { saved: id };
}

export async function deleteStaff(admin: SchoolAdmin, id: string) {
  const { userId, firstName, lastName, email } = await findStaff(admin, id);
  await admin.db.$transaction(async (tx) => {
    if (userId) {
      // Someone else has to take these over first, or registrations and results would wait for a closed account.
      const { hod, dapu, advising } = await responsibilities(tx, admin.institutionId, userId);
      if (dapu) throw conflict("This lecturer is DAPU. Remove them as DAPU first.");
      if (hod) throw conflict(`This lecturer is the HOD of ${hod.department.name}. DAPU has to remove them as HOD first.`);
      if (advising) throw conflict(`This lecturer is the level adviser for ${advising.programme.name}, ${advising.level} Level. Their HOD has to end that first.`);
      // The account first: if the list can't be saved after that, they are still on it and deleting again finishes.
      await prisma.$transaction(async (core) => {
        const now = new Date();
        const closed = await core.institutionMembership.updateMany({ where: { userId, institutionId: admin.institutionId, user: { role: { in: ["faculty", "hod", "dapu"] } } }, data: { isActive: false } });
        if (closed.count) await core.user.updateMany({ where: { id: userId, disabledAt: null }, data: { disabledAt: now, sessionsRevokedAt: now } });
      });
      // The staff ID can go to someone else now.
      await tx.facultyProfile.updateMany({ where: { userId }, data: { staffId: null } });
    }
    const deleted = await tx.staffRecord.deleteMany({ where: { id, userId } });
    if (deleted.count !== 1) throw conflict("This lecturer changed while you were deleting them. Refresh the list and try again.");
  }, { timeout: 20_000 });
  await recordAudit(prisma, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "STAFF_DELETED", targetType: "StaffRecord", targetId: id, before: { name: fullName({ firstName, lastName }), email, signedUp: !!userId } });
  return { deleted: id };
}
