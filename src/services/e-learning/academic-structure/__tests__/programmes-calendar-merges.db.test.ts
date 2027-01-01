// Programme years, session and semester dates, and department merges (roles plan, phase 7). Each school is built
// with staffSchool and removed afterwards.
import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { listProgrammeYears, setProgrammeYears } from "@/services/e-learning/academic-structure/programme-years.service";
import { createAcademicSession } from "@/services/e-learning/academic-administration/periods.service";
import { addNamedSemester, setSemesterDates, setSessionDates } from "@/services/e-learning/academic-structure/academic-calendar.service";
import { cancelDepartmentMerge, completeDepartmentMerge, listDepartmentMerges, startDepartmentMerge } from "@/services/e-learning/academic-structure/department-merge.service";
import { getSignupOptions } from "@/services/e-learning/student-management/signup-academics.service";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { cleanStaffSchool, staffSchool } from "@tests/helpers/staff-fixtures";

const tag = testTag();
let s: Awaited<ReturnType<typeof staffSchool>>;
let other: Awaited<ReturnType<typeof staffSchool>>;
let dapu: string, admin: string, session: { id: string };
const as = (userId: string, school = s) => ({ institutionId: school.institution.id, db: school.db, userId });
const scopeOf = (school: typeof s) => ({ institutionId: school.institution.id, db: school.db });
const calendarScope = (school = s) => ({ ...scopeOf(school), userId: dapu, role: "dapu" as const });
const utc = (value: string) => new Date(`${value}T00:00:00.000Z`);

before(async () => {
  s = await staffSchool(tag, "cal");
  other = await staffSchool(tag, "two");
  dapu = await s.member("dapu", "APPROVED");
  admin = await s.member("institution_admin", "APPROVED");
  await elearningDb.academicWorkspace.update({ where: { institutionId: s.institution.id }, data: { semesterNames: ["Alpha", "Omega"] } });
  session = await createAcademicSession(calendarScope(), { startYear: 2026, endYear: 2027, name: "2026/2027" });
});
after(async () => {
  await cleanStaffSchool(s.institution.id);
  await cleanStaffSchool(other.institution.id);
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("DAPU sets a programme's years; sign-up offers exactly its levels; shortening below a level in use is refused", async () => {
  assert.deepEqual((await setProgrammeYears(as(dapu), { programmeId: s.programme.id, years: "5" })).changed, true);
  assert.deepEqual((await listProgrammeYears(scopeOf(s))).find((p) => p.id === s.programme.id)?.levels, [100, 200, 300, 400, 500]);
  const options = await getSignupOptions(s.institution.id);
  assert.deepEqual(options.programmes.find((p) => p.id === s.programme.id)?.levels, [100, 200, 300, 400, 500]);

  const student = await s.member("student", "APPROVED");
  await s.db.studentProfile.create({ data: { userId: student, departmentId: s.science.id, programmeId: s.programme.id, level: 500, admissionSessionId: session.id } });
  await assert.rejects(setProgrammeYears(as(dapu), { programmeId: s.programme.id, years: "4" }), /500 Level .* can't be shorter than 5 years/);
  await assert.rejects(setProgrammeYears(as(dapu), { programmeId: s.programme.id, years: "8" }), /from 1 to 7/);
  await assert.rejects(setProgrammeYears(as(dapu, other), { programmeId: s.programme.id, years: "3" }), /doesn't exist/);
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: s.institution.id, action: "PROGRAMME_YEARS_SET", targetId: s.programme.id } }), 1);
});

it("generated semesters follow institutional definitions, enforce session years and reject overlap", async () => {
  await setSessionDates(calendarScope(), session.id, utc("2026-09-01"), utc("2027-08-31"));
  await assert.rejects(addNamedSemester(calendarScope(), ["Alpha", "Omega"], session.id, "Beta", utc("2026-09-10"), utc("2027-01-20")), /institutional semester definition/);
  await assert.rejects(addNamedSemester(calendarScope(), ["Alpha", "Omega"], session.id, "Alpha", utc("2025-08-01"), utc("2027-01-20")), /within.*session/);
  const alpha = await addNamedSemester(calendarScope(), ["Alpha", "Omega"], session.id, "Alpha", utc("2026-09-10"), utc("2027-01-20"));
  assert.equal(alpha.sequence, 1);
  await assert.rejects(addNamedSemester(calendarScope(), ["Alpha", "Omega"], session.id, "Omega", utc("2027-01-10"), utc("2027-06-30")), /overlap/);
  const omega = await addNamedSemester(calendarScope(), ["Alpha", "Omega"], session.id, "Omega", utc("2027-02-01"), utc("2027-06-30"));
  assert.equal(omega.sequence, 2);
  await assert.rejects(setSemesterDates(calendarScope(), omega.id, utc("2027-02-01"), utc("2027-01-01"), omega.updatedAt.toISOString()), /end.*after/);
  assert.equal((await s.db.academicSession.findUniqueOrThrow({ where: { id: session.id } })).startYear, 2026);
  await assert.rejects(setSemesterDates(calendarScope(other), omega.id, utc("2027-02-01"), utc("2027-06-01"), omega.updatedAt.toISOString()), /not found/i);
});

it("a merge waits for DAPU's HOD, then moves everything, keeps old result names and removes the old department", async () => {
  const artsProgramme = await s.db.programme.create({ data: { code: "ARTPR", name: "Fine Art", departmentId: s.arts.id } });
  const artsLecturer = await s.member("faculty", "APPROVED", s.arts.id);
  const scienceLecturer = await s.member("faculty", "APPROVED", s.science.id);
  await s.db.hodProfile.create({ data: { userId: artsLecturer, departmentId: s.arts.id } });
  const artsCourse = await s.db.course.create({ data: { code: "ART101", title: "Drawing", creditUnits: 2, departmentId: s.arts.id } });
  const semester = await s.db.semester.findFirstOrThrow({ where: { academicSessionId: session.id } });
  const student = await s.member("student", "APPROVED");
  await s.db.studentProfile.create({ data: { userId: student, departmentId: s.arts.id, programmeId: artsProgramme.id, level: 100, admissionSessionId: session.id } });
  await s.db.academicSession.update({ where: { id: session.id }, data: { isCurrent: true } });
  await s.db.semester.update({ where: { id: semester.id }, data: { isCurrent: true } });
  const oldResult = await s.db.result.create({ data: { studentUserId: student, courseId: artsCourse.id, academicSessionId: session.id, semesterId: semester.id, enteredByUserId: artsLecturer, status: "PUBLISHED" } });

  await assert.rejects(startDepartmentMerge(as(admin), { fromDepartmentId: s.arts.id, intoDepartmentId: s.arts.id }), /two different/);
  await assert.rejects(startDepartmentMerge(as(admin, other), { fromDepartmentId: s.arts.id, intoDepartmentId: s.science.id }), /doesn't exist/);
  const first = await startDepartmentMerge(as(admin), { fromDepartmentId: s.arts.id, intoDepartmentId: s.science.id });
  await assert.rejects(startDepartmentMerge(as(admin), { fromDepartmentId: s.arts.id, intoDepartmentId: s.science.id }), /already in a merge/);
  await cancelDepartmentMerge(as(admin), { mergeId: first.id });
  const merge = await startDepartmentMerge(as(admin), { fromDepartmentId: s.arts.id, intoDepartmentId: s.science.id });

  // Nothing moves until DAPU chooses the HOD.
  assert.equal((await s.db.programme.findUniqueOrThrow({ where: { id: artsProgramme.id } })).departmentId, s.arts.id);
  const listed = (await listDepartmentMerges(scopeOf(s))).find((m) => m.id === merge.id)!;
  const candidateIds = listed.candidates.map((c) => c.userId);
  assert.ok(candidateIds.includes(artsLecturer) && candidateIds.includes(scienceLecturer), "approved lecturers of both departments can be chosen");
  await assert.rejects(completeDepartmentMerge(as(dapu, other), { mergeId: merge.id, hodUserId: scienceLecturer }), /approved lecturer|doesn't exist/);

  const result = await completeDepartmentMerge(as(dapu), { mergeId: merge.id, hodUserId: scienceLecturer });
  assert.equal(result.programmes, 1);
  assert.equal(result.students, 1);
  assert.equal(result.courses, 1);
  assert.equal((await s.db.programme.findUniqueOrThrow({ where: { id: artsProgramme.id } })).departmentId, s.science.id);
  assert.equal((await s.db.facultyProfile.findUniqueOrThrow({ where: { userId: artsLecturer } })).departmentId, s.science.id);
  assert.equal((await s.db.result.findUniqueOrThrow({ where: { id: oldResult.id } })).departmentName, s.arts.name, "old results keep the old name");
  assert.equal(await s.db.department.count({ where: { id: s.arts.id } }), 0);
  assert.equal((await s.db.hodProfile.findUniqueOrThrow({ where: { departmentId: s.science.id } })).userId, scienceLecturer);
  assert.equal(await s.db.hodProfile.count({ where: { userId: artsLecturer } }), 0, "the old HOD appointment ended");
  const done = await s.db.departmentMerge.findUniqueOrThrow({ where: { id: merge.id } });
  assert.equal(done.status, "COMPLETED");
  assert.equal(done.fromDepartmentName, s.arts.name);
  assert.equal(await prisma.adminActionLog.count({ where: { institutionId: s.institution.id, action: "DEPARTMENT_MERGE_COMPLETED", targetId: merge.id } }), 1);
  await assert.rejects(completeDepartmentMerge(as(dapu), { mergeId: merge.id, hodUserId: scienceLecturer }), /isn't waiting/);
});
