// src/services/e-learning/grading/hod-approvals.service.ts
//
// HOD — Result Upload approval (AGENTS.md §23), scoped to the HOD's own department.
//
// This implementation collapses AGENTS.md §32's SUBMITTED -> VALIDATED -> APPROVED -> PUBLISHED into a single
// HOD action (SUBMITTED -> PUBLISHED); see docs/features/e-learning/decisions/hod-result-upload-collapses-workflow.md.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { forbidden, notFound } from "@/lib/service-error";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import type { HodProfile } from "@/generated/prisma-elearning";

// One row per course-with-SUBMITTED-results in the department — the HOD
// approves a whole course's result sheet at once, not one student at a
// time (matches how faculty submit — see
// src/services/e-learning/grading/faculty-results.service.ts#submitCourseResults).
export async function getPendingResultApprovals(scope: AcademicScope, hod: HodProfile, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) return [];

  const results = await scope.db.result.findMany({
    where: {
      status: "SUBMITTED",
      academicSessionId: academicContext.session.id,
      semesterId: academicContext.semester.id,
      course: { departmentId: hod.departmentId },
    },
    include: { course: true },
  });

  const byCourse = new Map<string, { course: (typeof results)[number]["course"]; count: number }>();
  for (const result of results) {
    if (!byCourse.has(result.courseId)) byCourse.set(result.courseId, { course: result.course, count: 0 });
    byCourse.get(result.courseId)!.count += 1;
  }
  return [...byCourse.values()];
}

export async function approveResultUpload(scope: AcademicScope, hod: HodProfile, courseId: string, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) throw forbidden("No current academic session/semester is set.");

  const course = await scope.db.course.findUnique({ where: { id: courseId } });
  if (!course) throw notFound("Course not found.");
  if (course.departmentId !== hod.departmentId) throw forbidden("That course isn't in your department.");

  await scope.db.result.updateMany({
    where: { courseId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "SUBMITTED" },
    data: { status: "PUBLISHED" },
  });
}
