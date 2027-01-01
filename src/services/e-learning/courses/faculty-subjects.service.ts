// src/services/e-learning/courses/faculty-subjects.service.ts
//
// A lecturer's "My Subjects": every CourseOffering they're assigned to (lecturer or coordinator) in the
// current session/semester, straight from CourseOfferingLecturer — what the HOD's Assign Lecturers writes.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { offeringPeriodFilter } from "../academic-administration/curriculum-resolution";
import { forbidden, notFound } from "@/lib/service-error";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";

export async function getMySubjects(scope: AcademicScope, facultyUserId: string, ctx: CurrentAcademicContext | null) {
  if (!ctx?.session || !ctx.semester) return [];
  const rows = await scope.db.courseOfferingLecturer.findMany({
    where: { facultyUserId, courseOffering: offeringPeriodFilter(ctx.session.id, ctx.semester.id) },
    include: { courseOffering: { include: { _count: { select: { materials: true } }, curriculumCourse: { include: { course: true, programme: true, curriculum: { include: { programme: true } } } } } } },
  });
  return rows
    .map((r) => {
      const cc = r.courseOffering.curriculumCourse;
      return {
        offeringId: r.courseOffering.id,
        role: r.role,
        code: cc.course.code,
        title: cc.course.title,
        creditUnits: cc.creditUnits,
        level: cc.level,
        programmeName: (cc.programme ?? cc.curriculum.programme)?.name ?? "Unavailable programme",
        materialCount: r.courseOffering._count.materials,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));
}

// Throws unless this faculty member is assigned to the offering; returns their role.
export async function requireMySubject(scope: AcademicScope, facultyUserId: string, offeringId: string) {
  const row = await scope.db.courseOfferingLecturer.findUnique({ where: { courseOfferingId_facultyUserId: { courseOfferingId: offeringId, facultyUserId } } });
  if (!row && !(await scope.db.courseOffering.count({ where: { id: offeringId } }))) throw notFound("Course not found.");
  if (!row) throw forbidden("You're not assigned to this course.");
  return row.role;
}
