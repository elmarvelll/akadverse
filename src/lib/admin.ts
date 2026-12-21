// Current database permission is authoritative for every administrative operation.
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/database/prisma";
import { unauthorized, forbidden } from "@/lib/service-error";

export async function requireAdmin(): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { isAdmin: true } });
  if (user?.isAdmin !== true) throw forbidden("Admin access required.");
  return session;
}
