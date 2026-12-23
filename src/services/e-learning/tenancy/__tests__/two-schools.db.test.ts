// src/services/e-learning/tenancy/__tests__/two-schools.db.test.ts
//
// Phase 2 step 6: codes, names, matric numbers and staff IDs are unique within a school, not across schools.
// Two schools with identical names (twoSchoolScenario) each keep and find their own records.

import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createSession } from "@/services/e-learning/academic-structure/academic-calendar.service";
import { createCourse, listCourses } from "@/services/e-learning/courses/course-structure.service";
import { assertAssignedToCourse } from "@/services/e-learning/courses/assigned-courses.service";
import { requireMySubject } from "@/services/e-learning/courses/faculty-subjects.service";
import { getRegisteredCourses } from "@/services/e-learning/courses/registered-courses.service";
import { getCurriculumForHod, hodApproveCurriculum } from "@/services/e-learning/courses/curriculum-review.service";
import { assignLecturer, listAssignableCourses } from "@/services/e-learning/courses/hod-offerings.service";
import { listStructuresForReview } from "@/services/e-learning/courses/curriculum/list-structures-for-review";
import { publishStructuresToHods } from "@/services/e-learning/courses/curriculum/publish-structures";
import { assertMatricAvailable } from "@/services/e-learning/student-management/signup-academics.service";
import { twoSchoolScenario } from "@tests/helpers/elearning-fixtures";
import { removeTestData } from "@tests/helpers/institution-fixtures";

let world: Awaited<ReturnType<typeof twoSchoolScenario>>;
before(async () => { world = await twoSchoolScenario(); });
after(() => removeTestData(world.tag));

it("saves the same course code, names, matric number and staff ID in two schools", async () => {
  const { a, b } = world;
  assert.equal(a.course.code, b.course.code);
  assert.notEqual(a.course.id, b.course.id);
  assert.equal(a.ctx.session!.name, b.ctx.session!.name);
  const [studentA, studentB] = await Promise.all([a, b].map((s) => elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: s.studentId } })));
  assert.equal(studentA.matricNumber, studentB.matricNumber);
  const [lecturerA, lecturerB] = await Promise.all([a, b].map((s) => elearningDb.facultyProfile.findUniqueOrThrow({ where: { userId: s.lecturerId } })));
  assert.equal(lecturerA.staffId, lecturerB.staffId);
  // Still unique within one school.
  await assert.rejects(elearningDb.course.create({ data: { institutionId: a.institutionId, code: a.course.code, title: "Again", creditUnits: 1 } }), { code: "P2002" });
});

it("each school's lookups by code find its own record", async () => {
  const { a, b } = world;
  for (const s of [a, b]) {
    const db = scopeAcademicDatabase(s.institutionId);
    assert.deepEqual((await db.course.findMany({ where: { code: s.course.code } })).map((c) => c.id), [s.course.id]);
    assert.equal((await db.course.findUniqueOrThrow({ where: { institutionId_code: { institutionId: s.institutionId, code: s.course.code } } })).id, s.course.id);
  }
});

it("creating a session or course checks only the same school for a duplicate", async () => {
  const { a, b, names } = world;
  const year = 4000 + Math.floor(Math.random() * 4000);
  const name = `${year}/${year + 1}`;
  const scope = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const sessionA = await createSession(scope(a.institutionId), name);
  const sessionB = await createSession(scope(b.institutionId), name);
  assert.notEqual(sessionA.id, sessionB.id);
  await assert.rejects(createSession(scope(a.institutionId), name), /already exists/);

  // B adds a course with A's code: a new course in B, not A's.
  const code = `NEW ${names}`;
  const first = await createCourse(scope(a.institutionId), { code, title: "New", creditUnits: 2 });
  const second = await createCourse(scope(b.institutionId), { code, title: "New", creditUnits: 2 });
  assert.equal(first.created, true);
  assert.equal(second.created, true);
  assert.equal(second.course.institutionId, b.institutionId);
  assert.equal((await createCourse(scope(a.institutionId), { code, title: "New", creditUnits: 2 })).course.id, first.course.id);
});

it("a matric number is taken only within its own school", async () => {
  const { a, b, names } = world;
  await assert.rejects(assertMatricAvailable(a.institutionId, `MAT/${names}`, "someone-else"), /already registered/);
  await assertMatricAvailable(a.institutionId, `MAT/${names}`, a.studentId);
  await assertMatricAvailable(b.institutionId, `MAT/OTHER-${names}`);
});

it("making a session or semester current in one school leaves the other school's alone", async () => {
  const { a, b } = world;
  const { setCurrentSession, setCurrentSemester } = await import("@/services/e-learning/academic-structure/academic-calendar.service");
  const { getCurrentAcademicContext } = await import("@/services/e-learning/shared/academic-calendar");
  const scopeA = { institutionId: a.institutionId, db: scopeAcademicDatabase(a.institutionId) };
  const scopeB = { institutionId: b.institutionId, db: scopeAcademicDatabase(b.institutionId) };
  await setCurrentSession(scopeB, b.ctx.session!.id);
  await setCurrentSemester(scopeB, b.ctx.semester!.id);
  await setCurrentSession(scopeA, a.ctx.session!.id);
  await setCurrentSemester(scopeA, a.ctx.semester!.id);
  const [currentA, currentB] = await Promise.all([getCurrentAcademicContext(scopeA), getCurrentAcademicContext(scopeB)]);
  assert.equal(currentA?.session?.id, a.ctx.session!.id);
  assert.equal(currentB?.session?.id, b.ctx.session!.id);
  assert.equal(currentB?.semester?.id, b.ctx.semester!.id);
  // Another school's session can't be made current from A.
  await assert.rejects(setCurrentSession(scopeA, b.ctx.session!.id), { status: 404 });
  await assert.rejects(setCurrentSemester(scopeA, b.ctx.semester!.id), { status: 404 });
});

// Phase 2 step 9: courses and curriculum.
it("courses and curriculum stay in their own school, and another school's IDs are not found", async () => {
  const { a, b } = world;
  const scopeA = { institutionId: a.institutionId, db: scopeAcademicDatabase(a.institutionId) };
  const scopeB = { institutionId: b.institutionId, db: scopeAcademicDatabase(b.institutionId) };
  const notFound = { status: 404 };

  // Same course code in both schools; each list shows only its own.
  const ids = (await listCourses(scopeA)).map((c) => c.id);
  assert.ok(ids.includes(a.course.id));
  assert.ok(!ids.includes(b.course.id));

  // Registrations: B's student has none through A, one through B.
  assert.deepEqual(await getRegisteredCourses(scopeA, b.studentId, b.ctx), []);
  assert.equal((await getRegisteredCourses(scopeB, b.studentId, b.ctx)).length, 1);

  // Lecturer checks: B's course and offering are "not found" from A, never "forbidden".
  await assert.rejects(assertAssignedToCourse(scopeA, b.lecturerId, b.course.id, b.ctx.session!.id, b.ctx.semester!.id), notFound);
  await assert.rejects(requireMySubject(scopeA, b.lecturerId, b.offering.id), notFound);
  await assertAssignedToCourse(scopeB, b.lecturerId, b.course.id, b.ctx.session!.id, b.ctx.semester!.id);

  // HOD in A: B's curriculum and curriculum course are not found; A's own lists hold none of B's.
  const departmentA = (await elearningDb.facultyProfile.findUniqueOrThrow({ where: { userId: a.lecturerId } })).departmentId;
  const hodA = await elearningDb.hodProfile.create({ data: { userId: `hod-a-${world.tag}`, departmentId: departmentA } });
  const placementB = await elearningDb.curriculumCourse.findUniqueOrThrow({ where: { id: b.offering.curriculumCourseId } });
  await assert.rejects(getCurriculumForHod(scopeA, hodA, placementB.curriculumId), notFound);
  await assert.rejects(hodApproveCurriculum(scopeA, hodA, placementB.curriculumId), notFound);
  await assert.rejects(assignLecturer(scopeA, hodA, placementB.id, a.otherLecturerId), notFound);
  const assignable = await listAssignableCourses(scopeA, hodA, {});
  assert.ok(assignable.courses.every((c) => c.curriculumCourseId !== placementB.id));
  assert.ok(assignable.sessions.every((s) => s.id !== b.ctx.session!.id));

  // DAPU in A: B's structures are neither listed nor publishable.
  assert.ok((await listStructuresForReview(scopeA)).every((c) => c.id !== placementB.curriculumId));
  await assert.rejects(publishStructuresToHods(scopeA, [placementB.curriculumId]), notFound);
});
