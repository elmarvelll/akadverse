// src/lib/marketplace-auth.ts
//
// Marketplace is students-only (AGENTS.md §9) — enforced at three levels:
// nav (hidden for non-students, see src/features/workspace/student/views/PageView.tsx's
// workspace cards), routing (src/proxy.ts blocks non-students from
// /student/dashboard/marketplace* and /api/marketplace* outright), and here:
// the backend check individual Marketplace service/controller code can
// call so it never trusts that the request even reached this far because
// of the proxy alone.
//
// Kept alongside src/lib/admin.ts (same shape: throws ServiceError,
// doesn't touch any Marketplace model itself) rather than inside
// src/services/marketplace/**, since — like requireSuperAdmin — it's a generic role
// check any Marketplace route can reach for, not owned by one resource.

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@/auth";
import { unauthorized, forbidden } from "@/lib/service-error";
import { prisma } from "@/lib/database/prisma";

export async function requireStudent(): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  if (session.user.role !== "student") {
    throw forbidden("Marketplace is only available to students.");
  }
  // Module switch: refused when the student's university has Marketplace off.
  const membership = await prisma.institutionMembership.findUnique({ where: { userId: session.user.id }, select: { institution: { select: { marketplaceEnabled: true } } } });
  if (membership && !membership.institution.marketplaceEnabled) throw forbidden("Marketplace isn't available for your university yet.");
  return session;
}
