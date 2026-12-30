import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { createCourse } from "../course-structure.service";
import { deleteUnusedCourse, editCourse, listManagedCourses, setCourseActive } from "../course-management.service";

const tag = testTag();
let a: Awaited<ReturnType<typeof courseScenario>>;
let b: Awaited<ReturnType<typeof courseScenario>>;
const scope = (school: typeof a) => ({ institutionId: school.institutionId, db: scopeAcademicDatabase(school.institutionId) });
before(async () => {
  a = await courseScenario({ school: await createTestInstitution(tag, "course-a") });
  b = await courseScenario({ school: await createTestInstitution(tag, "course-b") });
});
after(async () => { await removeTestData(tag); await elearningDb.$disconnect(); });
const fresh = () => createCourse(scope(a), { code: `NEW ${randomUUID().slice(0, 8)}`, title: "New standalone course", creditUnits: 3 });

it("reuses the existing add-course service and permits deletion of a new, unallocated course", async () => {
  const db = scope(a).db;
  const before = await db.curriculumCourse.count();
  const created = await fresh();
  const reused = await createCourse(scope(a), { code: created.course.code, title: "Ignored duplicate", creditUnits: 2 });
  assert.equal(reused.created, false); assert.equal(reused.course.id, created.course.id);
  assert.equal(await db.curriculumCourse.count(), before);
  const listed = (await listManagedCourses(scope(a))).find(course => course.id === created.course.id)!;
  assert.equal(listed.canDelete, true); assert.equal(listed.curriculumCourses.length, 0);
  await deleteUnusedCourse(scope(a), created.course.id);
  assert.equal(await db.course.findUnique({ where: { id: created.course.id } }), null);
});

it("archives an in-use course without losing registrations or placements, and restores it", async () => {
  const db = scope(a).db;
  const listed = (await listManagedCourses(scope(a))).find(course => course.id === a.course.id)!;
  assert.equal(listed.canDelete, false);
  assert.ok(listed.references.registrationItems > 0); assert.ok(listed.references.curriculumCourses > 0);
  assert.equal(listed.curriculumCourses[0].level, 100);
  const registrationCount = await db.courseRegistrationItem.count({ where: { courseId: a.course.id } });
  await assert.rejects(deleteUnusedCourse(scope(a), a.course.id), /Archive it instead/);
  await setCourseActive(scope(a), a.course.id, false);
  assert.equal((await db.course.findUniqueOrThrow({ where: { id: a.course.id } })).isActive, false);
  assert.equal(await db.courseRegistrationItem.count({ where: { courseId: a.course.id } }), registrationCount);
  await setCourseActive(scope(a), a.course.id, true);
  assert.equal((await db.course.findUniqueOrThrow({ where: { id: a.course.id } })).isActive, true);
});

it("edits metadata without rewriting curriculum credit units and denies another school's IDs", async () => {
  const db = scope(a).db;
  const placement = await db.curriculumCourse.findFirstOrThrow({ where: { courseId: a.course.id } });
  const department = await db.department.findFirstOrThrow();
  const values = { code: a.course.code, title: "Updated institutional title", creditUnits: 4, departmentId: department.id, description: "Updated description" };
  await editCourse(scope(a), a.course.id, values);
  assert.equal((await db.course.findUniqueOrThrow({ where: { id: a.course.id } })).title, values.title);
  assert.equal((await db.curriculumCourse.findUniqueOrThrow({ where: { id: placement.id } })).creditUnits, placement.creditUnits);
  for (const work of [() => editCourse(scope(b), a.course.id, values), () => setCourseActive(scope(b), a.course.id, false), () => deleteUnusedCourse(scope(b), a.course.id)]) {
    await assert.rejects(work, error => (error as { status: number }).status === 404);
  }
});

it("does not cascade-delete a concurrently committed teaching assignment", async () => {
  const { course } = await fresh();
  const db = scope(a).db;
  let inserted!: () => void;
  let release!: () => void;
  const ready = new Promise<void>(resolve => { inserted = resolve; });
  const gate = new Promise<void>(resolve => { release = resolve; });
  const writing = db.$transaction(async tx => {
    const assignment = await tx.courseAssignment.create({ data: { courseId: course.id, facultyUserId: a.lecturerId, academicSessionId: a.ctx.session!.id, semesterId: a.ctx.semester!.id } });
    inserted(); await gate; return assignment;
  }, { timeout: 15000 });
  await ready;
  const deletion = deleteUnusedCourse(scope(a), course.id).then(() => null, (error: unknown) => error);
  await new Promise(resolve => setTimeout(resolve, 75));
  release();
  const assignment = await writing;
  assert.equal(((await deletion) as { status: number }).status, 409);
  assert.ok(await db.courseAssignment.findUnique({ where: { id: assignment.id } }));
  await db.courseAssignment.delete({ where: { id: assignment.id } });
  await deleteUnusedCourse(scope(a), course.id);
});

it("creates programme-owned, programme-only and shared courses without curriculum allocations", async () => {
  const db = scope(a).db;
  const programme = await db.programme.findFirstOrThrow();
  const before = await db.curriculumCourse.count();
  const { course: owned } = await createCourse(scope(a), { code: `OWN ${randomUUID().slice(0, 8)}`, title: "Owned course", creditUnits: 3, departmentId: programme.departmentId, programmeId: programme.id });
  assert.equal(owned.programmeId, programme.id); assert.equal(owned.departmentId, programme.departmentId);
  const { course: programmeOnly } = await createCourse(scope(a), { code: `PROG ${randomUUID().slice(0, 8)}`, title: "Programme only", creditUnits: 2, programmeId: programme.id });
  assert.equal(programmeOnly.programmeId, programme.id); assert.equal(programmeOnly.departmentId, null);
  const { course: shared } = await fresh();
  assert.equal(shared.programmeId, null); assert.equal(shared.departmentId, null);
  assert.equal(await db.curriculumCourse.count(), before);
  const listed = (await listManagedCourses(scope(a))).find(course => course.id === owned.id)!;
  assert.equal(listed.programme?.id, programme.id); assert.equal(listed.canDelete, true);
  await editCourse(scope(a), owned.id, { code: owned.code, title: owned.title, creditUnits: 3, departmentId: null, programmeId: null, description: "" });
  assert.equal((await db.course.findUniqueOrThrow({ where: { id: owned.id } })).programmeId, null);
});

it("rejects foreign programmes, mismatched departments and raw cross-institution programme ownership", async () => {
  const db = scope(a).db;
  const programme = await db.programme.findFirstOrThrow();
  const foreign = await scope(b).db.programme.findFirstOrThrow();
  const department = await db.department.create({ data: { code: `X${randomUUID().slice(0, 8)}`, name: "Another department", collegeId: (await db.college.findFirstOrThrow()).id } });
  const values = { code: `CHECK ${randomUUID().slice(0, 8)}`, title: "Ownership check", creditUnits: 3 };
  await assert.rejects(createCourse(scope(a), { ...values, programmeId: foreign.id }), /programme.*exist|not found/i);
  await assert.rejects(createCourse(scope(a), { ...values, programmeId: programme.id, departmentId: department.id }), /programme must belong/);
  const { course } = await createCourse(scope(a), { ...values, programmeId: programme.id });
  await assert.rejects(editCourse(scope(a), course.id, { ...values, departmentId: department.id, description: "" }), /programme must belong/);
  await assert.rejects(editCourse(scope(a), course.id, { ...values, departmentId: null, programmeId: foreign.id, description: "" }), /programme.*exist|not found/i);
  await assert.rejects(elearningDb.$executeRawUnsafe('UPDATE "Course" SET "programmeId"=$1 WHERE "id"=$2', foreign.id, course.id), /foreign key|23503/i);
  assert.equal((await db.course.findUniqueOrThrow({ where: { id: course.id } })).programmeId, programme.id);
});

it("clears optional programme ownership when an unused programme is removed while retaining course ownership", async () => {
  const db = scope(a).db;
  const department = await db.department.findFirstOrThrow();
  const programme = await db.programme.create({ data: { code: `DEL${randomUUID().slice(0, 8)}`, name: "Temporary catalogue owner", departmentId: department.id } });
  const { course } = await createCourse(scope(a), { code: `KEEP ${randomUUID().slice(0, 8)}`, title: "Preserved course", creditUnits: 3, programmeId: programme.id });
  await db.programme.delete({ where: { id: programme.id } });
  const kept = await db.course.findUniqueOrThrow({ where: { id: course.id } });
  assert.equal(kept.programmeId, null); assert.equal(kept.institutionId, a.institutionId);
});

it("creates and edits zero-credit courses while rejecting negative, fractional and missing units", async () => {
  const { course } = await createCourse(scope(a), { code: `ZERO ${randomUUID().slice(0, 8)}`, title: "Zero-credit course", creditUnits: 0 });
  assert.equal(course.creditUnits, 0);
  const values = { code: course.code, title: course.title, departmentId: null, programmeId: null, description: "" };
  await editCourse(scope(a), course.id, { ...values, creditUnits: 3 });
  await editCourse(scope(a), course.id, { ...values, creditUnits: 0 });
  assert.equal((await scope(a).db.course.findUniqueOrThrow({ where: { id: course.id } })).creditUnits, 0);
  for (const creditUnits of [-1, 0.5, NaN, 31]) {
    await assert.rejects(editCourse(scope(a), course.id, { ...values, creditUnits }), /whole number from 0 to 30/);
  }
});
