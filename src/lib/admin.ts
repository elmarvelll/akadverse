// Current database permission is authoritative for every administrative operation.
// The role on the session is only a routing hint: these checks re-read the database.
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/database/prisma";
import { unauthorized, forbidden } from "@/lib/service-error";

// The AkadVerse team: role super_admin, account not disabled.
export async function requireSuperAdmin(): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, disabledAt: true } });
  if (user?.role !== "super_admin" || user.disabledAt) throw forbidden("Admin access required.");
  return session;
}

// A school's ICT department: role institution_admin, account not disabled. Returns the
// institution they manage (null until onboarding links one, phase 3 of the roles plan).
export async function requireInstitutionAdmin(): Promise<{ session: Session; institutionId: string | null }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, disabledAt: true, institutionMembership: { select: { institutionId: true, isActive: true } } } });
  if (user?.role !== "institution_admin" || user.disabledAt) throw forbidden("Institution admin access required.");
  const membership = user.institutionMembership;
  return { session, institutionId: membership?.isActive ? membership.institutionId : null };
}
