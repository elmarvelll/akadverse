import { prisma } from "@/lib/database/prisma";
import { badRequest, forbidden } from "@/lib/service-error";
import { assertAcademicMembership, effectiveDomain, institutionRole, SIGNUP_ROLES, stageAcceptsRole } from "@/services/institutions/policy";

export async function registrationInstitution(id: unknown, role: unknown) {
  const selectedRole = institutionRole(role);
  if (!(SIGNUP_ROLES as readonly string[]).includes(selectedRole)) throw badRequest("Sign up as a student or a lecturer. HOD and DAPU are given to lecturers by their university.");
  if (typeof id !== "string" || !id || id.length > 100) throw badRequest("Select an approved institution.");
  const institution = await prisma.institution.findUnique({ where: { id }, include: { roleDomains: true } });
  if (!institution?.isApproved || !institution.isActive) throw forbidden("This institution is not accepting registrations.");
  if (!stageAcceptsRole(institution.stage, selectedRole)) {
    throw forbidden(selectedRole === "student"
      ? "Your school is still setting up Akadverse. Student sign-up opens once it is ready."
      : "Your school is still setting up Akadverse. Staff sign-up opens once the school's admin opens it.");
  }
  return { institution, role: selectedRole, domain: effectiveDomain(institution, selectedRole), academicAvailable: institution.elearningEnabled === true };
}

export async function requireAcademicMembership(userId: string, role: string) {
  // Fresh DB state is authoritative, including role changes and suspension.
  const [user, membership] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { role: true } }),
    prisma.institutionMembership.findUnique({ where: { userId }, include: { institution: true } }),
  ]);
  if (!user || user.role !== role) throw forbidden("Your permissions changed. Please sign in again.");
  assertAcademicMembership(membership, role);
  return membership!;
}

export async function assertMembershipNotElsewhere(userId: string, institutionId: string) {
  const membership = await prisma.institutionMembership.findUnique({ where: { userId } });
  if (membership && (membership.institutionId !== institutionId || !membership.isActive)) throw forbidden("This account already has an institutional membership. Contact support.");
}

export async function saveVerifiedMembership(userId: string, institutionId: string, requestedRole: "student" | "faculty" | "hod" | "dapu", staffStatus: "PENDING" | "APPROVED" = requestedRole === "student" ? "APPROVED" : "PENDING") {
  await assertMembershipNotElsewhere(userId, institutionId);
  // A lecturer on the uploaded staff list is APPROVED by sign-up itself; any other staff membership waits for a decision.
  const saved = await prisma.institutionMembership.upsert({
    where: { userId },
    create: { userId, institutionId, requestedRole, emailVerifiedAt: new Date(), staffStatus }, update: {}
  });
  // The unique user constraint arbitrates concurrent links; recheck the winning row.
  if (saved.institutionId !== institutionId || !saved.isActive || saved.requestedRole !== requestedRole) throw forbidden("Institutional membership changed. Contact support.");
}
