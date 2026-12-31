// Several level advisers per level, who decided, the no-adviser route to the HOD and "Keep last year's advisers"
// (roles plan, phase 6). Each test builds its own school with staffSchool and removes it afterwards.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { addLevelAdvisor, applyCarryOver, listAdvisorContexts, previewCarryOver, unassignLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
import { approveAll, approveRegistration, getRegistrationsInScope, rejectRegistration } from "@/services/e-learning/course-registration/level-adviser.service";
import { approveRegistration as hodApprove, getPendingRegistrationApprovals, levelsWithoutAdviser } from "@/services/e-learning/course-registration/hod-approvals.service";
import { registerCourses } from "@/services/e-learning/course-registration/student-registration.service";
import { appointHod } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { testTag } from "@tests/helpers/institution-fixtures";
import { prepareAcademicOperations } from "@tests/helpers/academic-readiness";
import { staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>;
let scope: { institutionId: string; db: Awaited<ReturnType<typeof staffSchool>>["db"] };
let hod: Awaited<ReturnType<Awaited<ReturnType<typeof staffSchool>>["db"]["hodProfile"]["create"]>>;
let lastYear: { id: string }, thisYear: { id: string; name: string }, semester: { id: string; name: string };

before(async () => {
  s = await staffSchool(tag, "adv");
  scope = { institutionId: s.institution.id, db: s.db };
  const hodUser = await s.member("faculty", "APPROVED", s.science.id);
  hod = await s.db.hodProfile.create({ data: { userId: hodUser, departmentId: s.science.id } });
  // Levels come from the programme's length since phase 7; these tests use levels up to 700, so seven years.
  await s.db.programme.update({ where: { id: s.programme.id }, data: { durationYears: 7 } });
  lastYear = await s.db.academicSession.create({ data: { name: `2025/2026` } });
  thisYear = await s.db.academicSession.create({ data: { name: `2026/2027`, startYear: 2026, endYear: 2027, isCurrent: true } });
  semester = await s.db.semester.create({ data: { academicSessionId: thisYear.id, name: "First", sequence: 1, startDate: new Date(Date.now() - 86400000), endDate: new Date(Date.now() + 86400000 * 90), isCurrent: true } });
  await s.db.academicTimeFrame.create({ data: { type: "COURSE_REGISTRATION", academicSessionId: thisYear.id, semesterId: semester.id, startDate: new Date(Date.now() - 60000), endDate: new Date(Date.now() + 3600000) } });
  await s.db.academicTimeFrame.create({ data: { type: "COURSE_REGISTRATION_APPROVAL", academicSessionId: thisYear.id, semesterId: semester.id, startDate: new Date(Date.now() - 60000), endDate: new Date(Date.now() + 3600000) } });
});
after(async () => {
  // Assigned curriculum history remains in the isolated test database until its next reset.
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

const context = () => ({ session: thisYear, semester }) as unknown as Parameters<typeof approveAll>[2];
const add = (facultyUserId: string, level = 100, academicSessionId = thisYear.id) => addLevelAdvisor(scope, hod, { programmeId: s.programme.id, level, academicSessionId, facultyUserId });
const profile = (userId: string) => s.db.facultyProfile.findUniqueOrThrow({ where: { userId } });

async function student(level: number) {
  const userId = await s.member("student", "APPROVED");
  await s.db.studentProfile.create({ data: { userId, departmentId: s.science.id, programmeId: s.programme.id, level, admissionSessionId: thisYear.id } });
  return userId;
}
const waiting = (studentUserId: string, status: "PENDING_LEVEL_ADVISOR" | "PENDING_HOD" = "PENDING_LEVEL_ADVISOR") =>
  s.db.courseRegistration.create({ data: { studentUserId, academicSessionId: thisYear.id, semesterId: semester.id, status, submittedAt: new Date() } });

it("several approved lecturers can advise one level; a HOD, an unapproved lecturer or a busy lecturer can't", async () => {
  const one = await s.member("faculty", "APPROVED", s.science.id);
  const two = await s.member("faculty", "APPROVED", s.science.id);
  const pending = await s.member("faculty", "PENDING", s.science.id);
  await add(one, 200);
  await add(two, 200);
  assert.deepEqual((await add(two, 200)).changed, false, "adding the same adviser twice changes nothing");
  await assert.rejects(add(hod.userId, 200), /HOD can't also be a level adviser/);
  await assert.rejects(add(pending, 200), /approved lecturer/);
  await assert.rejects(add(one, 300), /already advises/);

  const listed = await listAdvisorContexts(scope, hod, thisYear.id, { level: 200 });
  const level200 = listed.contexts.find((c) => c.level === 200)!;
  assert.deepEqual(level200.advisers.map((a) => a.facultyUserId).sort(), [one, two].sort());
  const candidates = listed.faculty.map((f) => f.userId);
  assert.ok(!candidates.includes(hod.userId) && !candidates.includes(pending), "HODs and unapproved lecturers aren't offered");
});

it("any adviser of the level may decide; the first wins and the other sees who decided", async () => {
  const one = await s.member("faculty", "APPROVED", s.science.id);
  const two = await s.member("faculty", "APPROVED", s.science.id);
  await add(one, 400);
  await add(two, 400);
  const first = await waiting(await student(400));
  const second = await waiting(await student(400));

  // Both decide at once: exactly one wins.
  const outcomes = await Promise.allSettled([approveRegistration(scope, await profile(one), first.id), rejectRegistration(scope, await profile(two), first.id, "Missing a core course")]);
  assert.equal(outcomes.filter((o) => o.status === "fulfilled").length, 1);
  const decided = await s.db.courseRegistration.findUniqueOrThrow({ where: { id: first.id } });
  assert.ok(decided.adviserDecidedByUserId === one || decided.adviserDecidedByUserId === two);
  assert.ok(decided.adviserDecidedAt);
  const loser = decided.adviserDecidedByUserId === one ? two : one;
  await assert.rejects(approveRegistration(scope, await profile(loser), first.id), /already (approved|rejected) this registration/);

  await rejectRegistration(scope, await profile(two), second.id, "Please add CSC 401");
  const rejected = await s.db.courseRegistration.findUniqueOrThrow({ where: { id: second.id } });
  assert.equal(rejected.adviserDecidedByUserId, two);
  assert.equal(rejected.adviserNote, "Please add CSC 401");
  const seenByOne = (await getRegistrationsInScope(scope, await profile(one), context())).find((r) => r.id === second.id)!;
  assert.match(seenByOne.adviserDecidedByName ?? "", /faculty/);

  const third = await waiting(await student(400));
  assert.deepEqual(await approveAll(scope, await profile(one), context()), { approved: 1 });
  assert.equal((await s.db.courseRegistration.findUniqueOrThrow({ where: { id: third.id } })).adviserDecidedByUserId, one);
});

it("a level with no adviser sends registrations straight to the HOD, and the HOD's decision is recorded", async () => {
  const userId = await student(500);
  const studentProfile = await s.db.studentProfile.findUniqueOrThrow({ where: { userId } });
  const course = await s.db.course.create({ data: { code: `NOA${tag}`.slice(0, 20), title: "No adviser course", creditUnits: 3, departmentId: s.science.id } });
  const curriculum = await s.db.curriculum.create({ data: { programmeId: s.programme.id, academicSessionId: thisYear.id, semesterId: semester.id, name: "500 Level structure", status: "PUBLISHED", createdByUserId: hod.userId } });
  await s.db.curriculumCourse.create({ data: { curriculumId: curriculum.id, courseId: course.id, level: 500, creditUnits: 3, courseType: "CORE" } });

  await prepareAcademicOperations(elearningDb, s.institution.id, thisYear.id, await s.member("dapu", "APPROVED"));
  await registerCourses(scope, studentProfile, context() as never, [course.id]);
  const registration = await s.db.courseRegistration.findFirstOrThrow({ where: { studentUserId: userId } });
  assert.equal(registration.status, "PENDING_HOD");
  assert.equal(registration.noLevelAdviser, true);

  const warning = (await levelsWithoutAdviser(scope, hod, context() as never)).find((l) => l.level === 500)!;
  assert.equal(warning.waiting, 1);
  const pending = (await getPendingRegistrationApprovals(scope, hod, context() as never)).find((r) => r.id === registration.id)!;
  assert.equal(pending.noLevelAdviser, true);
  assert.equal(pending.adviserDecidedByName, null);

  await hodApprove(scope, hod, registration.id);
  const approved = await s.db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } });
  assert.equal(approved.status, "APPROVED");
  assert.equal(approved.hodDecidedByUserId, hod.userId);
});

it("when the last adviser of a level leaves, waiting students move to the HOD; while one remains they stay", async () => {
  const one = await s.member("faculty", "APPROVED", s.science.id);
  const two = await s.member("faculty", "APPROVED", s.science.id);
  const a1 = await add(one, 600);
  const a2 = await add(two, 600);
  const registration = await waiting(await student(600));

  const first = await unassignLevelAdvisor(scope, hod, a1.assignmentId, one);
  assert.equal(first.movedToHod, 0);
  assert.equal((await s.db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } })).status, "PENDING_LEVEL_ADVISOR");

  const last = await unassignLevelAdvisor(scope, hod, a2.assignmentId, two);
  assert.equal(last.movedToHod, 1);
  const moved = await s.db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } });
  assert.equal(moved.status, "PENDING_HOD");
  assert.equal(moved.noLevelAdviser, true);
});

it("appointing a level's only adviser as HOD of another department moves its waiting students to their HOD", async () => {
  const dapu = await s.member("dapu", "APPROVED");
  const artsAdviser = await s.member("faculty", "APPROVED", s.arts.id);
  const artsProgramme = await s.db.programme.create({ data: { code: `ARTP${tag}`.slice(0, 20).toUpperCase(), name: "Arts Programme", departmentId: s.arts.id } });
  const artsHod = await s.db.hodProfile.findUnique({ where: { departmentId: s.arts.id } });
  assert.equal(artsHod, null);
  await s.db.levelAdvisorAssignment.create({ data: { programmeId: artsProgramme.id, level: 100, academicSessionId: thisYear.id, facultyUserId: artsAdviser, createdByUserId: dapu } });
  const userId = await s.member("student", "APPROVED");
  await s.db.studentProfile.create({ data: { userId, departmentId: s.arts.id, programmeId: artsProgramme.id, level: 100, admissionSessionId: thisYear.id } });
  const registration = await waiting(userId);

  await appointHod({ institutionId: s.institution.id, db: s.db, userId: dapu }, { departmentId: s.arts.id, userId: artsAdviser, confirmEndAdviser: true });
  const moved = await s.db.courseRegistration.findUniqueOrThrow({ where: { id: registration.id } });
  assert.equal(moved.status, "PENDING_HOD");
  assert.equal(moved.noLevelAdviser, true);
});

it("keeps last year's advisers, explaining who can't carry over and which levels stay empty", async () => {
  const stays = await s.member("faculty", "APPROVED", s.science.id);
  const moved = await s.member("faculty", "APPROVED", s.science.id);
  const busy = await s.member("faculty", "APPROVED", s.science.id);
  for (const [userId, level] of [[stays, 100], [moved, 300], [busy, 700]] as const) {
    await s.db.levelAdvisorAssignment.create({ data: { programmeId: s.programme.id, level, academicSessionId: lastYear.id, facultyUserId: userId, createdByUserId: hod.userId } });
  }
  await s.db.facultyProfile.update({ where: { userId: moved }, data: { departmentId: s.arts.id } });
  await add(busy, 200);

  const preview = await previewCarryOver(scope, hod, thisYear.id);
  assert.equal(preview.previous?.id, lastYear.id);
  assert.deepEqual(preview.carry.map((c) => c.facultyUserId), [stays]);
  assert.deepEqual(preview.blocked.map((b) => b.reason).sort(), ["already advising this session", "left the department"]);
  assert.ok(preview.emptyLevels.some((l) => l.level === 300));
  assert.equal(await s.db.levelAdvisorAssignment.count({ where: { academicSessionId: thisYear.id, facultyUserId: stays } }), 0, "the preview saves nothing");

  assert.deepEqual(await applyCarryOver(scope, hod, thisYear.id), { carried: 1, skipped: 2 });
  assert.equal(await s.db.levelAdvisorAssignment.count({ where: { academicSessionId: thisYear.id, facultyUserId: stays, level: 100 } }), 1);
  assert.equal((await profile(stays)).isLevelAdviser, true);
  assert.deepEqual(await applyCarryOver(scope, hod, thisYear.id), { carried: 0, skipped: 3 }, "running it again adds nobody");
});
