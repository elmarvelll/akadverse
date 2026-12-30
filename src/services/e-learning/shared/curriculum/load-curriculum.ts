// src/services/e-learning/shared/curriculum/load-curriculum.ts
//
// Loads one curriculum with its programme/semester/session/courses and builds its display label.

import { notFound } from "@/lib/service-error";
import { operationalCurriculum } from "./operational-context";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// Another school's curriculum is "not found".
export async function loadCurriculum(scope: AcademicScope, id: string) {
  const c = await scope.db.curriculum.findUnique({
    where: { id },
    include: { programme: true, semester: true, academicSession: true, courses: true },
  });
  if (!c) throw notFound("Curriculum not found.");
  return operationalCurriculum(c);
}

export const label = (c: Awaited<ReturnType<typeof loadCurriculum>>) => `${c.programme.name} — ${c.academicSession.name} ${c.semester.name}`;
