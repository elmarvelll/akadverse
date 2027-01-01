import type { AcademicScope } from "../tenancy/context";
import type { Prisma } from "@/generated/prisma-elearning";
import { badRequest } from "@/lib/service-error";

/** Registration has no student-profile relation: resolve matching institutional IDs only when filtering. */
export async function registrationAudienceFilter(scope: AcademicScope, department?: string, level?: string): Promise<Prisma.CourseRegistrationWhereInput> {
  if (!department && !level) return {};
  if (level && (!/^\d{3}$/.test(level) || Number(level) < 100 || Number(level) > 900 || Number(level) % 100 !== 0)) throw badRequest("Choose a valid student level.");
  const profiles = await scope.db.studentProfile.findMany({
    where: { ...(department ? { departmentId: department } : {}), ...(level ? { level: Number(level) } : {}) },
    select: { userId: true },
  });
  return { studentUserId: { in: profiles.map(profile => profile.userId) } };
}
