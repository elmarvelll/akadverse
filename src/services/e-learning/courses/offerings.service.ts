import { withAcademicPeriod } from "../academic-administration/periods.service";
import { offeringForCurrentAllocation } from "../academic-administration/curriculum-resolution";
// src/services/e-learning/courses/offerings.service.ts
//
// CourseOffering: the teaching instance of a CurriculumCourse (spec §22-§24).
// Multiple lecturers; exactly one COORDINATOR who is also an assigned lecturer.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import type { OfferingLecturerRole } from "@/generated/prisma-elearning";

export async function createCourseOffering(scope: AcademicScope, p: {
  curriculumCourseId: string;
  lecturers: { facultyUserId: string; role: OfferingLecturerRole }[];
}) {
  const cc = await scope.db.curriculumCourse.findUnique({ where: { id: p.curriculumCourseId }, include: { curriculum: true } });
  if (!cc) throw notFound("Curriculum course not found.");
  if (cc.curriculum.status !== "APPROVED" && cc.curriculum.status !== "PUBLISHED") {
    throw conflict("Offerings can only be created once the curriculum is HOD-approved.");
  }

  const ids = p.lecturers.map((l) => l.facultyUserId);
  if (new Set(ids).size !== ids.length) throw badRequest("A lecturer can only be listed once.");
  if (p.lecturers.filter((l) => l.role === "COORDINATOR").length !== 1) throw badRequest("Exactly one coordinator is required.");
  const profiles = await scope.db.facultyProfile.findMany({ where: { userId: { in: ids } }, select: { userId: true } });
  if (profiles.length !== ids.length) throw badRequest("Every lecturer must have a faculty profile.");

  return withAcademicPeriod(scope, async tx => {
    const offering = await offeringForCurrentAllocation({ ...scope, db: tx }, cc.id);
    if (await tx.courseOfferingLecturer.count({ where: { courseOfferingId: offering.id } })) throw conflict("This course already has an offering.");
    return tx.courseOffering.update({
    where: { id: offering.id },
    data: {
      lecturers: { create: p.lecturers },
    },
    });
  });
}

// Lecturers only ever reach offerings they are assigned to (spec §31).
export async function listMyOfferings(scope: AcademicScope, facultyUserId: string) {
  return scope.db.courseOffering.findMany({
    where: { lecturers: { some: { facultyUserId } } },
    include: {
      lecturers: { where: { facultyUserId }, select: { role: true } },
      curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function requireOfferingAccess(scope: AcademicScope, facultyUserId: string, courseOfferingId: string) {
  const link = await scope.db.courseOfferingLecturer.findUnique({
    where: { courseOfferingId_facultyUserId: { courseOfferingId, facultyUserId } },
  });
  if (!link && !(await scope.db.courseOffering.count({ where: { id: courseOfferingId } }))) throw notFound("Course offering not found.");
  if (!link) throw forbidden("You're not assigned to this course offering.");
  return link; // link.role === "COORDINATOR" drives coordinator-only actions
}
