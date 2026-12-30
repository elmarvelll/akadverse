import { offeringPeriodFilter } from "../academic-administration/curriculum-resolution";
// src/services/e-learning/courses/assigned-courses.service.ts
//
// "Which courses/classes am I assigned to" — now read from CourseOfferingLecturer (what the HOD's
// Assign Lecturers page writes): a faculty member is assigned to a CourseOffering, which belongs to
// one published CurriculumCourse in one session + semester. Every Faculty module (results,
// timetable, materials) checks against this instead of trusting a courseId/offeringId the client
// sends: a faculty member can only touch courses they are authorized to teach.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { forbidden, notFound } from "@/lib/service-error";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";

const inSemester = (sessionId: string, semesterId: string) => offeringPeriodFilter(sessionId, semesterId);

export async function getAssignedCourses(scope: AcademicScope, facultyUserId: string, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) return [];
  const rows = await scope.db.courseOfferingLecturer.findMany({
    where: { facultyUserId, courseOffering: inSemester(academicContext.session.id, academicContext.semester.id) },
    include: { courseOffering: { include: { curriculumCourse: { include: { course: { include: { department: true } } } } } } },
  });
  return rows.map((r) => r.courseOffering.curriculumCourse.course);
}

// Throws unless `facultyUserId` is actually assigned (as lecturer or coordinator) to an offering of `courseId`
// in the given session/semester.
export async function assertAssignedToCourse(scope: AcademicScope, facultyUserId: string, courseId: string, academicSessionId: string, semesterId: string) {
  const row = await scope.db.courseOfferingLecturer.findFirst({
    where: { facultyUserId, courseOffering: { ...offeringPeriodFilter(academicSessionId, semesterId), curriculumCourse: { courseId } } },
    select: { id: true },
  });
  if (row) return;
  // Another school's course (or none) is "not found", never "forbidden".
  if (!(await scope.db.course.count({ where: { id: courseId } }))) throw notFound("Course not found.");
  throw forbidden("You're not assigned to teach this course this semester.");
}
