// src/services/e-learning/classroom/access.ts
//
// Who may do what in a live class. Two kinds of participant, both derived from the
// signed-in user's own records — never from an id the client sent:
//   - teacher: a lecturer/coordinator assigned to the class's CourseOffering (the same
//     rule as uploading materials). Only teachers present and run polls/questions.
//   - student: an APPROVED registration for the offering's course this session/semester
//     (the same rule as opening a course document).

import type { AcademicTransactionScope } from "@/services/e-learning/tenancy/context";
import { requireAcademicOperations } from "../academic-administration/readiness";
import { conflict } from "@/lib/service-error";
import { forbidden, notFound } from "@/lib/service-error";
import { assertStudentRegistered } from "@/services/e-learning/shared/course-materials/resolve-download";
import { loadOffering, requireLecturer } from "@/services/e-learning/shared/course-materials/offering-access";

export type ClassroomParticipant = { id: string; role: string };
export type ClassroomRole = "teacher" | "student";

export async function loadClassroom(scope: AcademicTransactionScope, sessionId: string) {
  const classroom = await scope.db.classroomSession.findUnique({ where: { id: sessionId } });
  if (!classroom) throw notFound("That class doesn't exist.");
  return classroom;
}

// Resolves the caller's role in this class or throws. Faculty must be assigned to the
// offering; students must be registered for it; every other role is refused.
export async function requireClassroomRole(scope: AcademicTransactionScope, user: ClassroomParticipant, sessionId: string) {
  const classroom = await loadClassroom(scope, sessionId);
  if (user.role === "faculty") {
    await requireLecturer(scope, user.id, classroom.courseOfferingId);
    return { classroom, role: "teacher" as const };
  }
  if (user.role === "student") {
    await assertStudentRegistered(scope, user.id, await loadOffering(scope, classroom.courseOfferingId));
    return { classroom, role: "student" as const };
  }
  throw forbidden("Classroom is only available to students and faculty.");
}

/** Live activity uses the active period and its assigned version; historical role/read access stays separate. */
export async function requireCurrentClassroomOffering(scope: AcademicTransactionScope, offeringId: string) {
  const ready = await requireAcademicOperations(scope);
  const offering = await loadOffering(scope, offeringId);
  const context = offering.curriculumCourse.curriculum;
  if (context.academicSessionId !== ready.activeSession?.id || context.semesterId !== ready.semester?.id || !ready.coverage.some(row => row.level === offering.curriculumCourse.level && row.assignment?.curriculumId === offering.curriculumCourse.curriculumId)) throw conflict("Live classes must use the active semester's assigned curriculum.");
}

export async function requireTeacher(scope: AcademicTransactionScope, user: ClassroomParticipant, sessionId: string) {
  const res = await requireClassroomRole(scope, user, sessionId);
  if (res.role !== "teacher") throw forbidden("Only the lecturer can do that.");
  await requireCurrentClassroomOffering(scope, res.classroom.courseOfferingId);
  return res.classroom;
}

// For actions students take: the class must exist, be one they belong to, and still be live.
export async function requireLiveStudentClassroom(scope: AcademicTransactionScope, studentUserId: string, sessionId: string) {
  const res = await requireClassroomRole(scope, { id: studentUserId, role: "student" }, sessionId);
  if (res.classroom.status !== "LIVE") throw forbidden("This class has ended.");
  await requireCurrentClassroomOffering(scope, res.classroom.courseOfferingId);
  return res.classroom;
}
