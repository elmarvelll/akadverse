// src/services/e-learning/student-management/course-students.service.ts
//
// The roster for one of a faculty member's assigned courses (AGENTS.md
// §18's "View students") — every student whose APPROVED registration for
// the current session/semester includes this course.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { resolveIdentities, fullName } from "@/services/e-learning/shared/identity";

export interface RosterStudent {
  userId: string;
  name: string;
  matricNumber: string | null;
  level: number;
}

// Within the lecturer's school (phase 2 step 8).
export async function getStudentsForCourse(scope: AcademicScope, courseId: string, academicSessionId: string, semesterId: string): Promise<RosterStudent[]> {
  const items = await scope.db.courseRegistrationItem.findMany({
    where: {
      courseId,
      courseRegistration: {
        academicSessionId,
        semesterId,
        status: "APPROVED",
      },
    },
    include: { courseRegistration: true },
  });

  const studentUserIds = items.map((item) => item.courseRegistration.studentUserId);
  if (studentUserIds.length === 0) return [];

  const [profiles, identities] = await Promise.all([
    scope.db.studentProfile.findMany({ where: { userId: { in: studentUserIds } } }),
    resolveIdentities(studentUserIds),
  ]);
  const profileByUserId = new Map(profiles.map((p) => [p.userId, p]));

  return studentUserIds.map((userId) => ({
    userId,
    name: fullName(identities.get(userId)),
    matricNumber: profileByUserId.get(userId)?.matricNumber ?? null,
    level: profileByUserId.get(userId)?.level ?? 0,
  }));
}
