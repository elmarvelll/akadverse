// src/services/e-learning/grading/faculty-results.service.ts
//
// Result entry for an assigned course (AGENTS.md §19): Test 1, Test 2,
// Exam, Full CA, computed into a total/grade/grade-point via
// src/services/e-learning/grading.ts (never scattered inline math), then
// submitted as a batch. Submission moves every DRAFT result for the course
// to SUBMITTED (AGENTS.md §32) — VALIDATED/APPROVED/PUBLISHED are HOD/DAPU
// transitions from later phases, so a submitted result just waits here
// until those exist.
//
// Every function assumes the caller already ran assertAssignedToCourse —
// see the Server Actions that call these.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest, forbidden, notFound } from "@/lib/service-error";
import { computeFullCA, computeTotalScore, gradeForScore } from "@/services/e-learning/shared/grading";
import { getStudentsForCourse } from "@/services/e-learning/student-management/course-students.service";
import { isTimeFrameOpen } from "@/services/e-learning/shared/timeframes";
import { assertAssignedToCourse } from "@/services/e-learning/courses/assigned-courses.service";

// Ensures every currently-registered (APPROVED) student for this course has
// a Result row to edit, creating empty DRAFT ones for anyone missing —
// safe to call every time the entry page loads (upsert, not overwrite).
export async function ensureResultRows(scope: AcademicScope, 
  courseId: string,
  academicSessionId: string,
  semesterId: string,
  enteredByUserId: string
) {
  const students = await getStudentsForCourse(scope, courseId, academicSessionId, semesterId);
  for (const student of students) {
    await scope.db.result.upsert({
      where: {
        studentUserId_courseId_academicSessionId_semesterId: {
          studentUserId: student.userId,
          courseId,
          academicSessionId,
          semesterId,
        },
      },
      update: {},
      create: { studentUserId: student.userId, courseId, academicSessionId, semesterId, enteredByUserId },
    });
  }
}

export async function getResultsForCourse(scope: AcademicScope, courseId: string, academicSessionId: string, semesterId: string) {
  return scope.db.result.findMany({
    where: { courseId, academicSessionId, semesterId },
  });
}

export async function updateResultScores(scope: AcademicScope, 
  resultId: string,
  facultyUserId: string,
  input: { test1: number | null; test2: number | null; exam: number | null; fullCAOverride: number | null }
) {
  const result = await scope.db.result.findUnique({ where: { id: resultId } });
  if (!result) throw notFound("Result not found.");
  if (result.status !== "DRAFT") throw forbidden("Only a draft result can be edited.");

  // Authorize the stored result, not only the separately submitted courseId.
  // Otherwise an assigned course can be paired with another course's resultId.
  await assertAssignedToCourse(scope, facultyUserId, result.courseId, result.academicSessionId, result.semesterId);

  const fullCA = computeFullCA(input.test1, input.test2, input.fullCAOverride);
  const totalScore = computeTotalScore(fullCA, input.exam);
  const { grade, gradePoint } = totalScore !== null ? gradeForScore(totalScore) : { grade: null, gradePoint: null };

  return scope.db.result.update({
    where: { id: resultId },
    data: {
      test1: input.test1,
      test2: input.test2,
      exam: input.exam,
      fullCA,
      totalScore,
      grade,
      gradePoint,
      enteredByUserId: facultyUserId,
    },
  });
}

// A sheet the HOD sent back (roles plan, phase 7) can be submitted again even after the upload window has closed,
// because the HOD asked for the correction. Anything else needs the window open.
export async function submitCourseResults(scope: AcademicScope, courseId: string, academicSessionId: string, semesterId: string) {
  const drafts = await scope.db.result.findMany({ where: { courseId, academicSessionId, semesterId, status: "DRAFT" }, select: { returnedAt: true } });
  const returned = drafts.length > 0 && drafts.every((d) => d.returnedAt);
  if (!returned) {
    const open = await isTimeFrameOpen(scope, "RESULT_UPLOAD", academicSessionId, semesterId);
    if (!open) throw forbidden("Result upload isn't open right now.");
  }

  await scope.db.result.updateMany({
    where: { courseId, academicSessionId, semesterId, status: "DRAFT" },
    data: { status: "SUBMITTED" },
  });
}

/** The HOD's latest "sent back" note on this course's sheet, while it's still with the lecturer. */
export function returnedSheet(results: { status: string; returnedAt: Date | null; returnNote: string | null }[]) {
  const returned = results.filter((r) => r.status === "DRAFT" && r.returnedAt).sort((a, b) => b.returnedAt!.getTime() - a.returnedAt!.getTime());
  return returned[0] ? { at: returned[0].returnedAt!, note: returned[0].returnNote ?? "" } : null;
}
