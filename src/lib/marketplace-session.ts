// Marketplace-only access checks. Keep AkadVerse's session/cookies and academic access unchanged.
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/database/prisma";
import { forbidden } from "@/lib/service-error";

export async function getActiveSession(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, marketplaceAccount: { select: { blocked: true } }, institutionMembership: { select: { institution: { select: { marketplaceEnabled: true } } } } },
  });
  if (!user) return null;
  if (user.role !== "student") throw forbidden("Marketplace is only available to students.");
  // Module switch (roles plan, phase 3): a student whose university has Marketplace off is refused here, on every
  // Marketplace API. Students with no university membership keep today's access.
  if (user.institutionMembership && !user.institutionMembership.institution.marketplaceEnabled) throw forbidden("Marketplace isn't available for your university yet.");
  if (user.marketplaceAccount?.blocked) throw forbidden("Your Marketplace account has been blocked. Contact support if you believe this is a mistake.");
  return session;
}
