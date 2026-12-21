import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { effectiveDomain, emailMatchesDomain, institutionRole } from "@/services/institutions/policy";

/** Reviewed maintenance only: never creates institutions or changes permissions. */
export async function backfillInstitutionMemberships(institutionId: string, userIds: string[], apply = false) {
  if (!institutionId || institutionId !== institutionId.trim() || institutionId.length > 100) throw new Error("Supply an explicit institution ID.");
  if (!Array.isArray(userIds) || userIds.length > 10000 || userIds.some(id => typeof id !== "string" || !id) || new Set(userIds).size !== userIds.length) throw new Error("Invalid reviewed user ID manifest.");
  const institution = await prisma.institution.findUnique({ where: { id: institutionId }, include: { roleDomains: true } });
  if (!institution?.isApproved || !institution.isActive) throw new Error("The selected institution must exist and be approved and active.");
  const reviewed: { userId: string; role: "student" | "faculty" | "hod" | "dapu" }[] = [];
  let ambiguous = 0;
  for (const userId of userIds) {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { institutionMembership: true } });
    if (!user) { ambiguous++; continue; }
    const role = institutionRole(user.role);
    const member = user.institutionMembership;
    if (!emailMatchesDomain(user.email, effectiveDomain(institution, role)) ||
        (member && (member.institutionId !== institutionId || member.requestedRole !== role || !member.isActive || !member.emailVerifiedAt))) { ambiguous++; continue; }
    // Unowned profiles may be reviewed for backfill; another tenant's may not.
    const where = { userId, OR: [{ institutionId: null }, { institutionId }] };
    const profiles = role === "student" ? await elearningDb.studentProfile.count({ where }) :
      role === "faculty" ? await elearningDb.facultyProfile.count({ where }) :
      role === "hod" ? await elearningDb.hodProfile.count({ where }) : await elearningDb.dapuProfile.count({ where });
    if (!profiles) { ambiguous++; continue; }
    reviewed.push({ userId, role });
  }
  if (apply) {
    if (ambiguous) throw new Error("Resolve ambiguous records before applying. No writes performed.");
    await prisma.$transaction(async tx => {
      const current = await tx.institution.findUnique({ where: { id: institutionId }, include: { roleDomains: true } });
      if (!current?.isApproved || !current.isActive) throw new Error("Institution availability changed.");
      for (const entry of reviewed) {
        const user = await tx.user.findUnique({ where: { id: entry.userId }, include: { institutionMembership: true } });
        if (!user || user.role !== entry.role || !emailMatchesDomain(user.email, effectiveDomain(current, entry.role))) throw new Error("Reviewed identity changed.");
        const saved = await tx.institutionMembership.upsert({ where: { userId: entry.userId }, update: {}, create: {
          userId: entry.userId, institutionId, requestedRole: entry.role, emailVerifiedAt: new Date(),
        } });
        if (saved.institutionId !== institutionId || saved.requestedRole !== entry.role || !saved.isActive || !saved.emailVerifiedAt) throw new Error("Membership changed; refusing reassignment.");
      }
    }, { timeout: 60000 });
  }
  return { mode: apply ? "apply" : "dry-run", institutionId, reviewed: userIds.length, eligible: reviewed.length, ambiguous };
}
