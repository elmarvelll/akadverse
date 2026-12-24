// src/services/e-learning/grading/hod-approvals.service.ts
//
// HOD — Result Upload approval (AGENTS.md §23), scoped to the HOD's own department.
//
// This implementation collapses AGENTS.md §32's SUBMITTED -> VALIDATED -> APPROVED -> PUBLISHED into a single
// HOD action (SUBMITTED -> PUBLISHED); see docs/features/e-learning/decisions/hod-result-upload-collapses-workflow.md.
//
// Roles plan, phase 7: the HOD may instead send the sheet back (SUBMITTED -> DRAFT) with a note for the lecturer.
// Both decisions record who made them and go in the audit log. The HOD may approve courses they teach. Publishing
// stores the department's name on each result, so a later merge doesn't rename old results.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { prisma } from "@/lib/database/prisma";
import { recordAudit } from "@/services/audit/record-audit";
import { notifyUsers } from "@/services/e-learning/shared/identity";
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

async function departmentCourse(scope: AcademicScope, hod: HodProfile, courseId: string, academicContext: CurrentAcademicContext | null) {
  if (!academicContext?.session || !academicContext.semester) throw forbidden("No current academic session/semester is set.");
  const course = await scope.db.course.findUnique({ where: { id: courseId }, include: { department: { select: { name: true } } } });
  if (!course) throw notFound("Course not found.");
  if (course.departmentId !== hod.departmentId) throw forbidden("That course isn't in your department.");
  const sheet = { courseId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id };
  return { course, sheet, where: { ...sheet, status: "SUBMITTED" as const } };
}

/** The lecturers who entered this sheet's results, to tell them about the decision. */
async function sheetLecturers(scope: AcademicScope, where: { courseId: string; academicSessionId: string; semesterId: string }) {
  const rows = await scope.db.result.findMany({ where, select: { enteredByUserId: true }, distinct: ["enteredByUserId"] });
  return rows.map((row) => row.enteredByUserId);
}

export async function approveResultUpload(scope: AcademicScope, hod: HodProfile, courseId: string, academicContext: CurrentAcademicContext | null) {
  const { course, sheet, where } = await departmentCourse(scope, hod, courseId, academicContext);
  const now = new Date();
  const { count } = await scope.db.result.updateMany({
    where,
    data: { status: "PUBLISHED", approvedByUserId: hod.userId, approvedAt: now, departmentName: course.department?.name ?? null },
  });
  if (count === 0) throw conflict("There are no submitted results for this course. They may have just been approved or sent back.");
  await prisma.$transaction((tx) => recordAudit(tx, {
    actorId: hod.userId, actorRole: "hod", institutionId: scope.institutionId, action: "RESULTS_APPROVED", targetType: "Course", targetId: courseId,
    message: `${course.code}: ${count} result${count === 1 ? "" : "s"} approved and published`, after: { results: count, academicSessionId: where.academicSessionId, semesterId: where.semesterId },
  }));
  await notifyUsers(await sheetLecturers(scope, sheet), {
    type: "RESULTS_APPROVED", title: "Results approved", message: `Your ${course.code} results were approved and published.`, link: `/faculty/e-learning/results/${courseId}`,
  });
  return { approved: count };
}

/** Sends a course's submitted sheet back to the lecturer with a note (required), for correction. */
export async function sendBackResultUpload(scope: AcademicScope, hod: HodProfile, courseId: string, note: string, academicContext: CurrentAcademicContext | null) {
  const text = note.trim();
  if (text.length < 5) throw badRequest("Tell the lecturer what to fix, for example \"Exam scores for two students are missing\".");
  if (text.length > 1000) throw badRequest("Keep the note under 1,000 characters.");
  const { course, sheet, where } = await departmentCourse(scope, hod, courseId, academicContext);
  const { count } = await scope.db.result.updateMany({
    where,
    data: { status: "DRAFT", returnedByUserId: hod.userId, returnedAt: new Date(), returnNote: text },
  });
  if (count === 0) throw conflict("There are no submitted results for this course. They may have just been approved or sent back.");
  await prisma.$transaction((tx) => recordAudit(tx, {
    actorId: hod.userId, actorRole: "hod", institutionId: scope.institutionId, action: "RESULTS_SENT_BACK", targetType: "Course", targetId: courseId,
    message: `${course.code}: ${count} result${count === 1 ? "" : "s"} sent back`, after: { results: count, note: text },
  }));
  await notifyUsers(await sheetLecturers(scope, sheet), {
    type: "RESULTS_SENT_BACK", title: "Results sent back", message: `Your HOD sent back the ${course.code} results: ${text}`, link: `/faculty/e-learning/results/${courseId}`,
  });
  return { returned: count };
}
