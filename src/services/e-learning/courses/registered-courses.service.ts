import { assignedCourseFilter } from "../academic-administration/curriculum-resolution";
// src/services/e-learning/courses/registered-courses.service.ts
//
// The one place that resolves "which courses is this student actually taking this semester" — an
// APPROVED CourseRegistration's items, for the current academic session/semester. Used by My Learning
// and the dashboard. Lecturers/coordinator come from the CourseOffering the HOD assigned.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { resolveIdentities, fullName } from "@/services/e-learning/shared/identity";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";

export interface RegisteredCourse {
  id: string;
  // The CourseOffering behind this course this semester (null until the HOD assigns lecturers).
  offeringId: string | null;
  code: string;
  title: string;
  creditUnits: number;
  // From the curriculum placement in this session + semester; null if the course is no longer in a curriculum.
  level: number | null;
  courseType: string | null;
  description: string | null;
  sessionName: string;
  semesterName: string;
  departmentName: string;
  lecturerName: string | null;
}

export async function getRegisteredCourses(scope: AcademicScope, studentUserId: string, academicContext: CurrentAcademicContext, { includeLecturerNames = true }: { includeLecturerNames?: boolean } = {}): Promise<RegisteredCourse[]> {
  const registration = await scope.db.courseRegistration.findUnique({
    where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: academicContext.session!.id, semesterId: academicContext.semester!.id } },
    include: { items: { include: { course: { include: { department: true } } }, orderBy: { course: { code: "asc" } } } },
  });

  // Only an APPROVED registration counts: pending, rejected and merely-selected courses are never "my courses".
  if (!registration || registration.status !== "APPROVED") return [];

  const courses = registration.items.map((item) => item.course);
  const profile = await scope.db.studentProfile.findUnique({ where: { userId: studentUserId } });
  const assigned = profile?.programmeId ? await assignedCourseFilter(scope, academicContext.session!.id, academicContext.semester!.id, profile.programmeId, profile.level) : { id: "__no_profile__" };
  const placements = await scope.db.curriculumCourse.findMany({
    where: {
      courseId: { in: courses.map((c) => c.id) },
      // The student's own programme only: another programme's offering of the same course is not theirs.
      ...(assigned.curriculumId ? assigned : { curriculum: { academicSessionId: academicContext.session!.id, semesterId: academicContext.semester!.id, programme: { studentProfiles: { some: { userId: studentUserId } } } } }),
    },
    select: {
      courseId: true, level: true, creditUnits: true, courseType: true,
      offerings: { where: { OR: [{ semesterId: academicContext.semester!.id }, { semesterId: null }] }, select: { id: true, lecturers: { select: { facultyUserId: true, role: true } } } },
    },
  });
  const placementByCourseId = new Map(placements.map((p) => [p.courseId, p]));
  const identities = await resolveIdentities(includeLecturerNames ? placements.flatMap((p) => p.offerings[0]?.lecturers.map((l) => l.facultyUserId) ?? []) : []);

  return courses.map((course) => {
    const placement = placementByCourseId.get(course.id);
    const lecturers = [...(placement?.offerings[0]?.lecturers ?? [])].sort((a, b) => (a.role === b.role ? 0 : a.role === "COORDINATOR" ? -1 : 1));
    return {
      id: course.id,
      offeringId: placement?.offerings[0]?.id ?? null,
      code: course.code,
      title: course.title,
      creditUnits: placement?.creditUnits ?? course.creditUnits,
      level: placement?.level ?? null,
      courseType: placement?.courseType ?? null,
      description: course.description,
      sessionName: academicContext.session!.name,
      semesterName: academicContext.semester!.name,
      departmentName: course.department?.name ?? "Shared",
      lecturerName: includeLecturerNames && lecturers.length ? lecturers.map((l) => fullName(identities.get(l.facultyUserId))).join(", ") : null,
    };
  });
}
