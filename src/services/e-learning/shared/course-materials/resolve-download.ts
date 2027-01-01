// src/services/e-learning/shared/course-materials/resolve-download.ts
//
// Who may open a document. Returns a short-lived signed URL, only after authorization: an assigned lecturer, the
// department's HOD, or a student with an APPROVED registration for the offering's course in its session/semester.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { assertStudentLearningAccess } from "@/services/e-learning/courses/eligible-courses.service";
import { forbidden, notFound } from "@/lib/service-error";
import { createSignedDownloadUrl } from "@/lib/storage/supabase-storage";
import { loadOffering, requireLecturer } from "@/services/e-learning/shared/course-materials/offering-access";

// `inline` asks for a URL the browser displays rather than saves (Study Zone's in-page PDF viewer); authorization is identical.
export async function resolveDownload(scope: AcademicScope, user: { id: string; role: string }, materialId: string, { inline = false }: { inline?: boolean } = {}) {
  const m = await scope.db.courseMaterial.findUnique({ where: { id: materialId } });
  if (!m) throw notFound("That material doesn't exist.");
  const o = await loadOffering(scope, m.courseOfferingId);

  if (user.role === "faculty") {
    await requireLecturer(scope, user.id, o.id);
  } else if (user.role === "hod") {
    const hod = await scope.db.hodProfile.findUnique({ where: { userId: user.id } });
    if (!hod || hod.departmentId !== o.curriculumCourse.curriculum.programme.departmentId) throw forbidden("This material isn't in your department.");
  } else if (user.role === "student") {
    await assertStudentLearningAccess(scope, user.id, o);
  } else {
    throw forbidden("You don't have access to this material.");
  }
  const url = await createSignedDownloadUrl(m.storageBucket, m.storagePath, inline ? null : m.fileName, 60);
  return { url, fileName: m.fileName };
}

// Compatibility name retained for callers; access now follows academic eligibility.
export { assertStudentLearningAccess as assertStudentRegistered } from "@/services/e-learning/courses/eligible-courses.service";
