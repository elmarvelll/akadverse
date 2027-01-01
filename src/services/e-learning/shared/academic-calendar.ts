// src/services/e-learning/shared/academic-calendar.ts
//
// The one place that resolves "what's the current academic session/
// semester" (AGENTS.md §31) — every dashboard/page that needs to show
// session-scoped data reads it from here instead of hard-coding a session
// string (AGENTS.md §12), and instead of each page repeating its own
// `isCurrent: true` query.
//
// Current means current in the user's own school (phase 2 step 7): each school sets its own, and the scoped
// client only sees that school's sessions and semesters.

import type { AcademicSession, Semester } from "@/generated/prisma-elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

export interface CurrentAcademicContext {
  session: AcademicSession | null;
  semester: Semester | null;
}

// Returns null (not a throw) when nothing's been configured yet — DAPU
// hasn't set a current session, or a fresh environment has no data at all.
// Callers render an empty/"not configured" state for that rather than
// treating it as an error.
export async function getCurrentAcademicContext(scope: { db: Pick<AcademicScope["db"], "academicSession" | "semester"> }): Promise<CurrentAcademicContext | null> {
  const session = await scope.db.academicSession.findFirst({ where: { isCurrent: true, isActive: true, completedAt: null } });
  if (!session) return null;

  const semester = await scope.db.semester.findFirst({
    where: { academicSessionId: session.id, isCurrent: true, isActive: true, completedAt: null },
  });

  return { session, semester };
}
