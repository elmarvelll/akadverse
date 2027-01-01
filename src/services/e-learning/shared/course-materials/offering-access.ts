// src/services/e-learning/shared/course-materials/offering-access.ts
//
// Shared building blocks for course documents: the storage bucket name, storage-path slugging, loading an offering with
// its session/semester, and the check that a faculty member is assigned to THAT offering.

import type { AcademicTransactionScope } from "@/services/e-learning/tenancy/context";
import { forbidden, notFound } from "@/lib/service-error";
import { operationalCurriculum } from "@/services/e-learning/shared/curriculum/operational-context";

export const BUCKET = () => process.env.SUPABASE_COURSE_MATERIALS_BUCKET || "Akadverdse documents";

export const slug = (s: string) => s.replace(/[^\w-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "x";

// The offering plus what's needed to build its storage folder and week count.
export async function loadOffering(scope: AcademicTransactionScope, courseOfferingId: string) {
  const o = await scope.db.courseOffering.findUnique({
    where: { id: courseOfferingId },
    include: { semester: { include: { academicSession: true } }, curriculumCourse: { include: { course: true, programme: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } } },
  });
  if (!o) throw notFound("That course offering doesn't exist.");
  return { ...o, curriculumCourse: { ...o.curriculumCourse, curriculum: operationalCurriculum({ ...o.curriculumCourse.curriculum, ...(o.semester ? { semester: o.semester, semesterId: o.semester.id, academicSession: o.semester.academicSession, academicSessionId: o.semester.academicSessionId, programme: o.curriculumCourse.programme, programmeId: o.curriculumCourse.programmeId } : {}) }) } };
}

// The caller must be a lecturer or coordinator OF THIS offering.
export async function requireLecturer(scope: AcademicTransactionScope, facultyUserId: string, courseOfferingId: string) {
  const link = await scope.db.courseOfferingLecturer.findUnique({ where: { courseOfferingId_facultyUserId: { courseOfferingId, facultyUserId } } });
  // Another school's offering (or none) is "not found", never "forbidden".
  if (!link && !(await scope.db.courseOffering.count({ where: { id: courseOfferingId } }))) throw notFound("That course offering doesn't exist.");
  if (!link) throw forbidden("You're not assigned to this course.");
  return link;
}
