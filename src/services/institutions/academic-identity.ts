import { cache } from "react";
import { prisma } from "@/lib/database/prisma";


// The JWT refresh and academic guard share one authoritative read in a server render.
// React cache is request-scoped; suspension, revocation and membership changes apply on the next request.
export const readAcademicIdentity = cache((userId: string) => prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, role: true, disabledAt: true, sessionsRevokedAt: true,
      institutionMembership: {
        select: {
          institutionId: true, isActive: true, staffStatus: true, requestedRole: true, emailVerifiedAt: true,
          institution: { select: { isActive: true, isApproved: true, elearningEnabled: true } },
        },
      },
    },
  }));
