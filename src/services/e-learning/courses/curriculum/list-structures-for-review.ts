// src/services/e-learning/courses/curriculum/list-structures-for-review.ts
//
// DAPU Review Saved Courses: every non-archived structure (optionally filtered) with per-level and overall totals.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { CurriculumStatus } from "@/generated/prisma-elearning";
import { operationalCurriculum } from "@/services/e-learning/shared/curriculum/operational-context";

// Review Course: every non-archived structure (optionally filtered), complete with ALL its
// courses, per-level subtotals and overall totals. Curriculum is the source of truth.
export async function listStructuresForReview(scope: AcademicScope, filter: { departmentId?: string; programmeId?: string; academicSessionId?: string; semesterId?: string; status?: CurriculumStatus } = {}) {
  const list = await scope.db.curriculum.findMany({
    where: {
      programmeId: { not: null }, academicSessionId: { not: null }, semesterId: { not: null },
      status: filter.status ?? { notIn: ["ARCHIVED", "DRAFT"] },
      ...(filter.academicSessionId ? { academicSessionId: filter.academicSessionId } : {}),
      ...(filter.semesterId ? { semesterId: filter.semesterId } : {}),
      programme: { ...(filter.programmeId ? { id: filter.programmeId } : {}), ...(filter.departmentId ? { departmentId: filter.departmentId } : {}) },
    },
    include: {
      programme: { include: { department: { include: { college: true } } } },
      semester: true,
      academicSession: true,
      courses: { include: { course: true }, orderBy: [{ level: "asc" }, { course: { code: "asc" } }] },
    },
    orderBy: [{ academicSession: { name: "desc" } }, { semester: { sequence: "asc" } }, { programme: { name: "asc" } }],
  });
  return list.map(operationalCurriculum).map((c) => {
    const levels = [...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b);
    return {
      ...c,
      totalCourses: c.courses.length,
      totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0),
      byLevel: levels.map((level) => {
        const rows = c.courses.filter((x) => x.level === level);
        return { level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) };
      }),
    };
  });
}
