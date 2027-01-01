// The institution admin chooses who is DAPU, from the school's lecturers, the way DAPU chooses HODs. It is a
// responsibility on the lecturer's account (services/e-learning/tenancy/responsibilities.ts): it starts and ends on their
// next request, and the account stays a lecturer. A school can have several. Nobody is DAPU and HOD, or DAPU and level
// adviser: a session acts as one of them, so the other's work would be out of reach.
import { prisma } from "@/lib/database/prisma";
import { conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { liveAdvising } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { approvedLecturerIds } from "@/services/e-learning/shared/identity";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { isUniqueViolation } from "./shared";

export async function makeDapu(admin: SchoolAdmin, userId: string) {
  if (!(await approvedLecturerIds(admin.institutionId, [userId])).has(userId)) throw notFound("Choose an approved lecturer of your university.");
  try {
    await admin.db.$transaction(async (tx) => {
      // Appointing a HOD takes the same lock, so nobody ends up both.
      await tx.$queryRaw`SELECT "id" FROM "FacultyProfile" WHERE "userId" = ${userId} AND "institutionId" = ${admin.institutionId} FOR UPDATE`;
      if (!(await tx.facultyProfile.findUnique({ where: { userId }, select: { id: true } }))) throw conflict("This lecturer has no department yet. Add them to your staff list first.");
      if (await tx.dapuProfile.findUnique({ where: { userId }, select: { id: true } })) throw conflict("This lecturer is already DAPU.");
      const hod = await tx.hodProfile.findUnique({ where: { userId }, select: { department: { select: { name: true } } } });
      if (hod) throw conflict(`This lecturer is the HOD of ${hod.department.name}. DAPU has to remove them as HOD first.`);
      const advises = await tx.levelAdvisorAssignment.findFirst({ where: liveAdvising(userId), select: { level: true, programme: { select: { name: true } } } });
      if (advises) throw conflict(`This lecturer is the level adviser for ${advises.programme.name}, ${advises.level} Level. Their HOD has to end that first.`);
      await tx.dapuProfile.create({ data: { userId } });
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("This lecturer is already DAPU.");
    throw error;
  }
  await prisma.$transaction(async (tx) => {
    // Limited DAPU access another DAPU gave them (Teams) is replaced, so it doesn't outlive this.
    await tx.dapuDelegation.updateMany({ where: { institutionId: admin.institutionId, userId, isActive: true }, data: { isActive: false, revokedAt: new Date(), revokedByUserId: admin.userId } });
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "DAPU_APPOINTED", targetType: "User", targetId: userId });
  });
  return { dapu: true };
}

export async function removeDapu(admin: SchoolAdmin, userId: string) {
  const user = await prisma.user.findFirst({ where: { id: userId, institutionMembership: { is: { institutionId: admin.institutionId } } }, select: { role: true } });
  // An account from when people signed up as DAPU has no department, so it can't become a lecturer until the list gives one.
  if (user?.role === "dapu") throw conflict("This account was made as DAPU and has no department. Upload your staff list with their school email and department first, then remove them as DAPU.");
  const { count } = user ? await admin.db.dapuProfile.deleteMany({ where: { userId } }) : { count: 0 };
  if (!count) throw notFound("This person isn't DAPU.");
  await recordAudit(prisma, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "DAPU_REMOVED", targetType: "User", targetId: userId });
  return { dapu: false };
}
