// Results sent back to the lecturer with a note, corrected and approved; the HOD's decisions are recorded
// (roles plan, phase 7). The school is built with staffSchool and removed afterwards.
import "@tests/helpers/env";
import type { Prisma } from "@/generated/prisma-elearning";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { approveResultUpload, getPendingResultApprovals, sendBackResultUpload } from "@/services/e-learning/grading/hod-approvals.service";
import { returnedSheet, submitCourseResults } from "@/services/e-learning/grading/faculty-results.service";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>;
let other: Awaited<ReturnType<typeof staffSchool>>;
let hodScience: Awaited<ReturnType<Awaited<ReturnType<typeof staffSchool>>["db"]["hodProfile"]["create"]>>;
let lecturer: string, course: { id: string }, ctx: { session: { id: string; name: string }; semester: { id: string; name: string } };
const scope = () => ({ institutionId: s.institution.id, db: s.db });
// Seed an already-submitted sheet through an actual submission window, then remove the fixture window
// so the returned-sheet tests still verify the existing closed-window exception.
async function seedResult(input:{data:Prisma.ResultUncheckedCreateInput}) {
  const key={type:"RESULT_UPLOAD" as const,academicSessionId:input.data.academicSessionId,semesterId:input.data.semesterId};
  const previous=await s.db.academicTimeFrame.findUnique({where:{type_academicSessionId_semesterId:key}});
  const window=previous?null:await s.db.academicTimeFrame.create({data:{...key,startDate:new Date(Date.now()-60000),endDate:new Date(Date.now()+3600000)}});
  try{return await s.db.result.create(input);}finally{if(window)await s.db.academicTimeFrame.delete({where:{id:window.id}});}
}


before(async () => {
  s = await staffSchool(tag, "res");
  other = await staffSchool(tag, "oth");
  const hodUser = await s.member("faculty", "APPROVED", s.science.id);
  hodScience = await s.db.hodProfile.create({ data: { userId: hodUser, departmentId: s.science.id } });
  lecturer = await s.member("faculty", "APPROVED", s.science.id);
  const session = await s.db.academicSession.create({ data: { name: "2026/2027", isCurrent: true } });
  const semester = await s.db.semester.create({ data: { academicSessionId: session.id, name: "First", sequence: 1, startDate: new Date(Date.now() - 86400000), endDate: new Date(Date.now() + 86400000 * 90), isCurrent: true } });
  ctx = { session, semester };
  course = await s.db.course.create({ data: { code: "RES101", title: "Results course", creditUnits: 3, departmentId: s.science.id } });
  for (let i = 0; i < 2; i++) {
    const student = await s.member("student", "APPROVED");
    await seedResult({ data: { studentUserId: student, courseId: course.id, academicSessionId: session.id, semesterId: semester.id, enteredByUserId: lecturer, totalScore: 60, status: "SUBMITTED" } });
  }
});
after(async () => {
  await cleanStaffSchool(s.institution.id);
  await cleanStaffSchool(other.institution.id);
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

const rows = () => s.db.result.findMany({ where: { courseId: course.id } });

it("the HOD sends results back with a note; the lecturer sees it and can resubmit even after the window closed", async () => {
  await assert.rejects(sendBackResultUpload(scope(), hodScience, course.id, "no", ctx as never), /what to fix/);
  await assert.rejects(sendBackResultUpload(scope(), { ...hodScience, departmentId: s.arts.id }, course.id, "Exam scores are missing", ctx as never), /isn't in your department/);

  assert.deepEqual(await sendBackResultUpload(scope(), hodScience, course.id, "Exam scores are missing", ctx as never), { returned: 2 });
  const returned = await rows();
  assert.ok(returned.every((r) => r.status === "DRAFT" && r.returnedByUserId === hodScience.userId && r.returnNote === "Exam scores are missing"));
  assert.equal(returnedSheet(returned)?.note, "Exam scores are missing");
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: s.institution.id, action: "RESULTS_SENT_BACK", targetId: course.id } }), 1);
  await assert.rejects(sendBackResultUpload(scope(), hodScience, course.id, "Exam scores are missing", ctx as never), /no submitted results/);

  // No RESULT_UPLOAD window exists, yet a sent-back sheet can go back to the HOD.
  await submitCourseResults(scope(), course.id, ctx.session.id, ctx.semester.id);
  assert.ok((await rows()).every((r) => r.status === "SUBMITTED"));
  assert.equal((await getPendingResultApprovals(scope(), hodScience, ctx as never)).find((p) => p.course.id === course.id)?.count, 2);
});

it("approving records who approved and keeps the department's name; another school's HOD can't touch it", async () => {
  const outsiderUser = await other.member("faculty", "APPROVED", other.science.id);
  const outsider = await other.db.hodProfile.create({ data: { userId: outsiderUser, departmentId: other.science.id } });
  await assert.rejects(approveResultUpload({ institutionId: other.institution.id, db: other.db }, outsider, course.id, ctx as never), /not found/i);

  assert.deepEqual(await approveResultUpload(scope(), hodScience, course.id, ctx as never), { approved: 2 });
  const published = await rows();
  assert.ok(published.every((r) => r.status === "PUBLISHED" && r.approvedByUserId === hodScience.userId && r.approvedAt && r.departmentName === s.science.name));
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: s.institution.id, action: "RESULTS_APPROVED", targetId: course.id } }), 1);
  await assert.rejects(approveResultUpload(scope(), hodScience, course.id, ctx as never), /no submitted results/);
});

it("a HOD may approve results for a course they teach", async () => {
  const taught = await s.db.course.create({ data: { code: "RES102", title: "Taught by the HOD", creditUnits: 2, departmentId: s.science.id } });
  const student = await s.member("student", "APPROVED");
  await seedResult({ data: { studentUserId: student, courseId: taught.id, academicSessionId: ctx.session.id, semesterId: ctx.semester.id, enteredByUserId: hodScience.userId, totalScore: 70, status: "SUBMITTED" } });
  assert.deepEqual(await approveResultUpload(scope(), hodScience, taught.id, ctx as never), { approved: 1 });
  assert.equal((await s.db.result.findFirstOrThrow({ where: { courseId: taught.id } })).approvedByUserId, hodScience.userId);
});
