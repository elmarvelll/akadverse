import { prisma } from "@/lib/prisma";
import { badRequest, forbidden } from "@/lib/service-error";
import { assertLegacyAcademicMembership, effectiveDomain, institutionRole, LEGACY_WORKSPACE_KEY } from "./policy";

export async function registrationInstitution(id: unknown, role: unknown) {
  const selectedRole = institutionRole(role);
  if (typeof id !== "string" || !id || id.length > 100) throw badRequest("Select an approved institution.");
  const institution = await prisma.institution.findUnique({ where: { id }, include: { roleDomains: true } });
  if (!institution?.isApproved || !institution.isActive) throw forbidden("This institution is not accepting registrations.");
  return { institution, role: selectedRole, domain: effectiveDomain(institution, selectedRole), academicAvailable: institution.legacyWorkspaceKey === LEGACY_WORKSPACE_KEY };
}

export async function requireAcademicMembership(userId: string, role: string) {
  // Fresh DB state is authoritative, including role changes and suspension.
  const [user, membership] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { role: true } }),
    prisma.institutionMembership.findUnique({ where: { userId }, include: { institution: true } }),
  ]);
  if (!user || user.role !== role) throw forbidden("Your permissions changed. Please sign in again.");
  assertLegacyAcademicMembership(membership, role);
  return membership!;
}

export async function assertMembershipNotElsewhere(userId: string, institutionId: string) {
  const membership = await prisma.institutionMembership.findUnique({ where: { userId } });
  if (membership && (membership.institutionId !== institutionId || !membership.isActive)) throw forbidden("This account already has an institutional membership. Contact support.");
}

export async function saveVerifiedMembership(userId: string, institutionId: string, requestedRole: "student" | "faculty" | "hod" | "dapu") {
  await assertMembershipNotElsewhere(userId, institutionId);
  const saved = await prisma.institutionMembership.upsert({ where: { userId },
    create: { userId, institutionId, requestedRole, emailVerifiedAt: new Date() }, update: {} });
  // The unique user constraint arbitrates concurrent links; recheck the winning row.
  if (saved.institutionId !== institutionId || !saved.isActive || saved.requestedRole !== requestedRole) throw forbidden("Institutional membership changed. Contact support.");
}
