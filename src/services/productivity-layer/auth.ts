import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/database/prisma";
import { unauthorized, forbidden } from "@/lib/service-error";
import { withDiagnosticPhase } from "@/services/productivity-layer/diagnostics";

export async function requireProductivityUser(expectedUserId?: string | null) {
  const session = await withDiagnosticPhase("auth.session", () => getServerSession(authOptions));
  if (!session?.user?.id) throw unauthorized("Your session is missing or expired. Sign in again to open your workspace.");
  if (expectedUserId && expectedUserId !== session.user.id) throw unauthorized("Your account changed. Reload your workspace.");
  return requireProductivityActor(session.user.id);
}

/** Server-only: callers must establish signed delegation before using this entry point. */
export async function requireProductivityActor(ownerId: string) {
  const user = await withDiagnosticPhase("auth.user", () => prisma.user.findUnique({ where: { id: ownerId }, select: { id: true, firstName: true, lastName: true, email: true, role: true, institutionMembership: { select: { institution: { select: { productivityEnabled: true } } } } } }));
  if (!user) throw unauthorized("The account linked to this session no longer exists. Sign in again with an existing student account.");
  // This feature is mounted in the existing student workspace. It has no
  // institution-wide/admin sharing scope, nor access to other students' data.
  if (user.role !== "student") throw forbidden("Productivity Layer is available in the student workspace.");
  // Module switch (roles plan, phase 3): refused when the student's university has Productivity off.
  if (user.institutionMembership && !user.institutionMembership.institution.productivityEnabled) throw forbidden("Productivity isn't available for your university.");
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role };
}
