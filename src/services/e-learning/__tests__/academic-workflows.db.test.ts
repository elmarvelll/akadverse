import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, it, mock } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { elearningDb as db } from "@/lib/database/elearning";
import { courseScenario, memberAccount } from "@tests/helpers/elearning-fixtures";
import { registerCourses } from "@/services/e-learning/course-registration/student-registration.service";
import { setCurrentSemester, setCurrentSession } from "@/services/e-learning/academic-structure/academic-calendar.service";
import { syncAllFacultyAdvisorState } from "@/services/e-learning/shared/level-advisor-state";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
// One school's scope: its current session and semester are its own (phase 2 step 7).
const schoolOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
import { assignOrChangeLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
import { approveRegistration as adviserApprove } from "@/services/e-learning/course-registration/level-adviser.service";
import { approveRegistration as hodApprove } from "@/services/e-learning/course-registration/hod-approvals.service";
import { assertAssignedToCourse } from "@/services/e-learning/courses/assigned-courses.service";
import { ensureResultRows, submitCourseResults, updateResultScores } from "@/services/e-learning/grading/faculty-results.service";
import { approveResultUpload } from "@/services/e-learning/grading/hod-approvals.service";
import { ServiceError } from "@/lib/service-error";
mock.module("next/cache", { namedExports: { revalidatePath() {} } });
after(async () => { signInAs(null); await Promise.all([prisma.$disconnect(), db.$disconnect()]); });
const forbidden = (e: unknown) => e instanceof ServiceError && e.status === 403;

it("DAPU can create a calendar through the authenticated server action; other roles cannot", async () => {
  const f = await courseScenario({ institutionalIdentity: true });
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: f.studentId } });
  const user = await prisma.user.create({ data: { email: `${randomUUID()}@dapu.example.test`, firstName: "Synthetic", lastName: "Dapu", password: "test-only", role: "dapu", institutionMembership: { create: { institutionId: member.institutionId, requestedRole: "dapu", emailVerifiedAt: new Date() } } } });
  await db.dapuProfile.create({ data: { userId: user.id } });
  const { createSessionAction } = await import("@/features/e-learning/dapu/dashboard/actions");
  let year = 3000;
  while (await db.academicSession.findUnique({ where: { institutionId_name: { institutionId: member.institutionId, name: `${year}/${year + 1}` } } })) year++;
  const name = `${year}/${year + 1}`; const form = new FormData(); form.set("name", name);
  signInAs({ ...user, role: "student" }); await assert.rejects(createSessionAction(form), forbidden);
  assert.equal(await db.academicSession.count({ where: { name } }), 0);
  signInAs(user); await createSessionAction(form);
  assert.equal(await db.academicSession.count({ where: { name } }), 1);
});
it("student registration requires an open window, eligible courses and adviser/HOD scope before approval", async () => {
  const f = await courseScenario({ institutionalIdentity: true });
  const id = await f.makeStudent(null); const profile = await db.studentProfile.findUniqueOrThrow({ where: { userId: id } });
  const membership = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: f.studentId } });
  const hodUser = await prisma.user.create({ data: { email: `${randomUUID()}@hod.example.test`, firstName: "Synthetic", lastName: "Hod", password: "test-only", role: "hod", institutionMembership: { create: { institutionId: membership.institutionId, requestedRole: "hod", emailVerifiedAt: new Date() } } } });
  const hod = await db.hodProfile.create({ data: { userId: hodUser.id, departmentId: profile.departmentId } });
  await assert.rejects(registerCourses(schoolOf(f.institutionId), profile, f.ctx, [f.course.id]), forbidden);
  await db.academicTimeFrame.create({ data: { type: "COURSE_REGISTRATION", academicSessionId: f.ctx.session!.id, semesterId: f.ctx.semester!.id, startDate: new Date(Date.now() - 60000), endDate: new Date(Date.now() + 3600000) } });
  const school = schoolOf(f.institutionId);
  const previous = await school.db.academicSession.findFirst({ where: { isCurrent: true } });
  await setCurrentSession(school, f.ctx.session!.id);
  try {
  await assignOrChangeLevelAdvisor(schoolOf(f.institutionId), hod, { programmeId: profile.programmeId!, level: profile.level, academicSessionId: f.ctx.session!.id, facultyUserId: f.lecturerId });
  await assert.rejects(registerCourses(schoolOf(f.institutionId), profile, f.ctx, ["foreign-course"]), forbidden);
  assert.deepEqual(await registerCourses(schoolOf(f.institutionId), profile, f.ctx, [f.course.id]), { courses: 1, units: 3 });
  const registration = await db.courseRegistration.findUniqueOrThrow({ where: { studentUserId_academicSessionId_semesterId: { studentUserId: id, academicSessionId: f.ctx.session!.id, semesterId: f.ctx.semester!.id } } });
  assert.equal(registration.status, "PENDING_LEVEL_ADVISOR");
  await assert.rejects(registerCourses(schoolOf(f.institutionId), profile, f.ctx, [f.course.id]), forbidden);
  const adviser = await db.facultyProfile.findUniqueOrThrow({ where: { userId: f.lecturerId } });
  await adviserApprove(schoolOf(f.institutionId), adviser, registration.id);
  assert.equal((await db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } })).status, "PENDING_HOD");
  await assert.rejects(hodApprove(schoolOf(f.institutionId), { ...hod, departmentId: "foreign-department" }, registration.id), forbidden);
  await hodApprove(schoolOf(f.institutionId), hod, registration.id);
  assert.equal((await db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } })).status, "APPROVED");
  } finally {
    if (previous) await setCurrentSession(school, previous.id);
    else { await db.academicSession.update({ where: { id: f.ctx.session!.id }, data: { isCurrent: false } }); await syncAllFacultyAdvisorState(school); }
  }
});
it("only assigned faculty can edit results, and HOD publication is department-scoped", async () => {
  const f = await courseScenario(); const profile = await db.studentProfile.findUniqueOrThrow({ where: { userId: f.studentId } });
  await db.course.update({ where: { id: f.course.id }, data: { departmentId: profile.departmentId } });
  await ensureResultRows(schoolOf(f.institutionId), f.course.id, f.ctx.session!.id, f.ctx.semester!.id, f.lecturerId);
  const result = await db.result.findFirstOrThrow({ where: { studentUserId: f.studentId, courseId: f.course.id } });
  const scores = { test1: 15, test2: 15, exam: 50, fullCAOverride: null };
  await assert.rejects(assertAssignedToCourse(schoolOf(f.institutionId), f.otherLecturerId, f.course.id, f.ctx.session!.id, f.ctx.semester!.id), forbidden);
  await assert.rejects(updateResultScores(schoolOf(f.institutionId), result.id, f.otherLecturerId, scores), forbidden);
  await updateResultScores(schoolOf(f.institutionId), result.id, f.lecturerId, scores);
  assert.equal((await db.result.findUniqueOrThrow({ where: { id: result.id } })).totalScore, 80);
  await assert.rejects(submitCourseResults(schoolOf(f.institutionId), f.course.id, f.ctx.session!.id, f.ctx.semester!.id), forbidden);
  await db.academicTimeFrame.create({ data: { type: "RESULT_UPLOAD", academicSessionId: f.ctx.session!.id, semesterId: f.ctx.semester!.id, startDate: new Date(Date.now() - 60000), endDate: new Date(Date.now() + 3600000) } });
  await submitCourseResults(schoolOf(f.institutionId), f.course.id, f.ctx.session!.id, f.ctx.semester!.id);
  // The approval records the HOD, so like every HOD they have an account in the school.
  const hod = await db.hodProfile.create({ data: { userId: await memberAccount(f.institutionId, "faculty"), departmentId: profile.departmentId } });
  await assert.rejects(approveResultUpload(schoolOf(f.institutionId), { ...hod, departmentId: "foreign-department" }, f.course.id, f.ctx), forbidden);
  await approveResultUpload(schoolOf(f.institutionId), hod, f.course.id, f.ctx);
  assert.equal((await db.result.findUniqueOrThrow({ where: { id: result.id } })).status, "PUBLISHED");
  await assert.rejects(updateResultScores(schoolOf(f.institutionId), result.id, f.lecturerId, scores), forbidden);
});

it("a forged resultId cannot bypass the faculty server action's submitted-course check", async () => {
  const own = await courseScenario({ institutionalIdentity: true });
  const foreign = await courseScenario();
  await ensureResultRows(schoolOf(foreign.institutionId), foreign.course.id, foreign.ctx.session!.id, foreign.ctx.semester!.id, foreign.lecturerId);
  const target = await db.result.findFirstOrThrow({ where: { studentUserId: foreign.studentId, courseId: foreign.course.id } });
  const school = schoolOf(own.institutionId);
  const previousSession = await school.db.academicSession.findFirst({ where: { isCurrent: true } });
  const previousSemester = await school.db.semester.findFirst({ where: { isCurrent: true } });
  const user = await prisma.user.findUniqueOrThrow({ where: { id: own.lecturerId } });
  signInAs({ ...user, role: "faculty" });
  await setCurrentSession(school, own.ctx.session!.id); await setCurrentSemester(school, own.ctx.semester!.id);
  try {
    const { updateResultAction } = await import("@/features/e-learning/faculty/results/[courseId]/actions");
    const form = new FormData(); form.set("courseId", own.course.id); form.set("resultId", target.id); form.set("exam", "60");
    await assert.rejects(updateResultAction(form), forbidden);
    assert.deepEqual(await db.result.findUniqueOrThrow({ where: { id: target.id } }), target);
  } finally {
    if (previousSession) await setCurrentSession(school, previousSession.id);
    else { await school.db.academicSession.updateMany({ where: { isCurrent: true }, data: { isCurrent: false } }); await syncAllFacultyAdvisorState(school); }
    if (previousSemester) await setCurrentSemester(school, previousSemester.id);
    else await school.db.semester.updateMany({ where: { isCurrent: true }, data: { isCurrent: false } });
  }
});
