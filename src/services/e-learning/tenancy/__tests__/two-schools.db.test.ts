// src/services/e-learning/tenancy/__tests__/two-schools.db.test.ts
//
// Phase 2 step 6: codes, names, matric numbers and staff IDs are unique within a school, not across schools.
// Two schools with identical names (twoSchoolScenario) each keep and find their own records.

import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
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
import { approveRegistration as hodApproveRegistration } from "@/services/e-learning/course-registration/hod-approvals.service";
import { findRegistration } from "@/services/e-learning/course-registration/student-registration.service";
import { assignOrChangeLevelAdvisor, unassignLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
import { ensureResultRows, updateResultScores } from "@/services/e-learning/grading/faculty-results.service";
import { approveResultUpload } from "@/services/e-learning/grading/hod-approvals.service";
import { getResultsByStudent } from "@/services/e-learning/grading/department-results.service";
import { getTimeFrame } from "@/services/e-learning/shared/timeframes";
import { installFakeProviders } from "@tests/helpers/fake-providers";
import { requestUpload } from "@/services/e-learning/learning-materials/upload-material";
import { listMaterials } from "@/services/e-learning/learning-materials/list-materials";
import { deleteMaterial } from "@/services/e-learning/learning-materials/delete-material";
import { resolveDownload } from "@/services/e-learning/shared/course-materials/resolve-download";
import { recordIngestCallback } from "@/services/e-learning/ai-ingest/ingest-material";
import { schoolOfRow } from "@/services/e-learning/tenancy/system-lookups";
import { startClass, listStudentClassrooms } from "@/services/e-learning/classroom/sessions";
import { getClassroomState } from "@/services/e-learning/classroom/state";
import { askQuestion } from "@/services/e-learning/classroom/questions";
import { createJoinToken } from "@/services/e-learning/classroom/token";
import { ownedConversation, listConversations, deleteConversation } from "@/services/e-learning/stuwart/conversations";
import { attachmentContext } from "@/services/e-learning/stuwart/attachment-context";
import { assertMatricAvailable } from "@/services/e-learning/student-management/signup-academics.service";
import { dueRevisionCards, revealRevisionCard } from "@/services/e-learning/revision-questions/students";
import { validateTeachingDelivery } from "@/services/e-learning/revision-questions/processing";
import { preparedLearningSnapshot } from "@/services/e-learning/learning-ai/snapshot";
import { learningCallStore } from "@/services/e-learning/learning-ai/metering";
import { getOfferingDetail } from "@/services/e-learning/shared/offering-detail";
import { twoSchoolScenario } from "@tests/helpers/elearning-fixtures";
import { removeTestData } from "@tests/helpers/institution-fixtures";

let world: Awaited<ReturnType<typeof twoSchoolScenario>>;
const dapus = new Map<string, string>();
const asDapu = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId), role: "dapu" as const, userId: dapus.get(institutionId)! });
before(async () => {
  installFakeProviders(); world = await twoSchoolScenario();
  for (const school of [world.a, world.b]) {
    const user = await prisma.user.create({ data: { firstName: "Test", lastName: "DAPU", email: `dapu-${school.institutionId}@legacy.example.test`, password: "unused", role: "dapu", institutionMembership: { create: { institutionId: school.institutionId, requestedRole: "dapu", emailVerifiedAt: new Date() } } } });
    dapus.set(school.institutionId, user.id);
    await elearningDb.academicWorkspace.update({ where: { institutionId: school.institutionId }, data: { semesterNames: ["First"] } });
  }
});
// A HOD is a lecturer of the school with a verified account; the school's client refuses changes recorded by anyone else.
async function hodIn(institutionId: string, userId: string, departmentId: string) {
  await prisma.user.upsert({ where: { id: userId }, update: {}, create: {
    id: userId, email: `${userId}@legacy.example.test`, firstName: "Synthetic", lastName: "Hod", password: "test-only", role: "faculty",
    institutionMembership: { create: { institutionId, requestedRole: "faculty", emailVerifiedAt: new Date() } },
  } });
  return (await elearningDb.hodProfile.findUnique({ where: { departmentId } })) ?? elearningDb.hodProfile.create({ data: { userId, departmentId } });
}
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
  const scope = asDapu;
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

it("activation refuses implicit switches and leaves the other school's period unchanged", async () => {
  const { a, b } = world;
  const { setCurrentSession, setCurrentSemester } = await import("@/services/e-learning/academic-structure/academic-calendar.service");
  const { getCurrentAcademicContext } = await import("@/services/e-learning/shared/academic-calendar");
  const scopeA = asDapu(a.institutionId);
  const scopeB = asDapu(b.institutionId);
  await assert.rejects(setCurrentSession(scopeB, b.ctx.session!.id), /already active/);
  await assert.rejects(setCurrentSemester(scopeB, b.ctx.semester!.id), /activation unavailable/);
  await assert.rejects(setCurrentSession(scopeA, a.ctx.session!.id), /already active/);
  await assert.rejects(setCurrentSemester(scopeA, a.ctx.semester!.id), /activation unavailable/);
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
  const hodA = await hodIn(a.institutionId, `hod-a-${world.tag}`, departmentA);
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

// Phase 2 step 10: registration, level advisers and results.
it("registrations, level advisers, time frames and results stay in their own school", async () => {
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  const notFound = { status: 404 };
  const hodOf = async (s: typeof a, label: string) => {
    const departmentId = (await elearningDb.facultyProfile.findUniqueOrThrow({ where: { userId: s.lecturerId } })).departmentId;
    return hodIn(s.institutionId, `hod-${label}-${world.tag}`, departmentId);
  };
  const [hodA, hodB] = [await hodOf(a, "a"), await hodOf(b, "b")];

  // Time frames: B's registration window doesn't exist for A, even with the same names.
  await scopeB.db.academicTimeFrame.create({ data: { type: "COURSE_REGISTRATION", academicSessionId: b.ctx.session!.id, semesterId: b.ctx.semester!.id, startDate: new Date(Date.now() - 60000), endDate: new Date(Date.now() + 3600000) } });
  assert.equal((await getTimeFrame(scopeB, "COURSE_REGISTRATION", b.ctx.session!.id, b.ctx.semester!.id)).phase, "ACTIVE");
  assert.equal((await getTimeFrame(scopeA, "COURSE_REGISTRATION", b.ctx.session!.id, b.ctx.semester!.id)).phase, "NOT_CONFIGURED");

  // Registrations: A can't read or approve B's.
  const pendingB = await b.makeStudent("PENDING_HOD");
  const registrationB = await findRegistration(scopeB, pendingB, b.ctx);
  assert.ok(registrationB);
  assert.equal(await findRegistration(scopeA, pendingB, b.ctx), null);
  await assert.rejects(hodApproveRegistration(scopeA, hodA, registrationB!.id), notFound);

  // Level advisers: B's assignment can't be removed from A.
  const programmeB = (await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: b.studentId } })).programmeId!;
  const assignmentB = await assignOrChangeLevelAdvisor(scopeB, hodB, { programmeId: programmeB, level: 100, academicSessionId: b.ctx.session!.id, facultyUserId: b.lecturerId });
  await assert.rejects(unassignLevelAdvisor(scopeA, hodA, assignmentB.assignmentId, b.lecturerId), notFound);
  // ...and A can't appoint for B's programme or B's lecturer.
  await assert.rejects(assignOrChangeLevelAdvisor(scopeA, hodA, { programmeId: programmeB, level: 100, academicSessionId: b.ctx.session!.id, facultyUserId: b.lecturerId }));
  await unassignLevelAdvisor(scopeB, hodB, assignmentB.assignmentId, b.lecturerId);

  // Results: B's result isn't visible or editable from A, and A's HOD can't publish B's course.
  await ensureResultRows(scopeB, b.course.id, b.ctx.session!.id, b.ctx.semester!.id, b.lecturerId);
  const resultB = await scopeB.db.result.findFirstOrThrow({ where: { studentUserId: b.studentId, courseId: b.course.id } });
  assert.deepEqual(await getResultsByStudent(scopeA, b.studentId), []);
  assert.equal((await getResultsByStudent(scopeB, b.studentId)).length, 1);
  await assert.rejects(updateResultScores(scopeA, resultB.id, a.lecturerId, { test1: 1, test2: 1, exam: 1, fullCAOverride: null }), notFound);
  await assert.rejects(approveResultUpload(scopeA, hodA, b.course.id, a.ctx), notFound);
});

// Phase 2 step 11: materials, files and ingestion.
it("course materials, downloads and AI ingestion stay in their own school", async () => {
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  const notFound = { status: 404 };
  const materialB = await scopeB.db.courseMaterial.create({ data: {
    courseOfferingId: b.offering.id, uploadedByFacultyUserId: b.lecturerId, title: "B notes", type: "NOTES", startWeek: 1, endWeek: 1,
    fileName: "notes.pdf", mimeType: "application/pdf", fileSize: 1000, storageBucket: "test", storagePath: `b-${world.tag}`,
    aiIngestStatus: "PENDING", aiTask: { create: { documentId: `b-doc-${world.tag}` } },
  } });

  // Lists, downloads and deletes: B's material doesn't exist for A.
  assert.deepEqual(await listMaterials(scopeA, b.offering.id), []);
  await assert.rejects(resolveDownload(scopeA, { id: a.studentId, role: "student" }, materialB.id), notFound);
  await assert.rejects(resolveDownload(scopeA, { id: a.lecturerId, role: "faculty" }, materialB.id), notFound);
  await assert.rejects(deleteMaterial(scopeA, a.lecturerId, materialB.id), notFound);

  // Uploads: never into B's offering from A, and new files go under the school's own folder.
  const meta = { type: "NOTES", title: "Notes", startWeek: 1, endWeek: 1, fileName: "notes.pdf", size: 100, mimeType: "application/pdf" };
  await assert.rejects(requestUpload(scopeA, a.lecturerId, { ...meta, courseOfferingId: b.offering.id }), notFound);
  const signed = await requestUpload(scopeA, a.lecturerId, { ...meta, courseOfferingId: a.offering.id });
  assert.ok(signed.path.startsWith(`${a.institutionId}/`), signed.path);

  // AI ingestion callbacks take the school from our own task row; an unknown document changes nothing.
  assert.equal(await schoolOfRow("aiIngestTask", `b-doc-${world.tag}`), b.institutionId);
  assert.equal(await recordIngestCallback({ document_id: `unknown-${world.tag}`, status: "failed" }), false);
});

// Phase 2 step 12: live classrooms.
it("live classes, their state and join tokens stay in their own school", async () => {
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  const notFound = { status: 404 };

  await assert.rejects(startClass(scopeA, a.lecturerId, b.offering.id), notFound);
  // A ready, institution-wide assignment is required for live operations; old unassigned history remains readable.
  await assert.rejects(startClass(scopeB, b.lecturerId, b.offering.id), /Academic Operations is locked/);
  const profile = await scopeB.db.studentProfile.findUniqueOrThrow({ where: { userId: b.studentId }, include: { programme: true } });
  const slot = await scopeB.db.semesterSlot.findFirstOrThrow({ where: { name: b.ctx.semester!.name } });
  await scopeB.db.semester.update({ where: { id: b.ctx.semester!.id }, data: { semesterSlotId: slot.id } });
  const blueprint = await scopeB.db.curriculum.create({ data: { name: `Classroom readiness ${world.tag}`, createdByUserId: asDapu(b.institutionId).userId, status: "PUBLISHED", publishedAt: new Date() } });
  const levels = Array.from({ length: profile.programme!.durationYears }, (_, index) => (index + 1) * 100);
  for (const level of levels) await scopeB.db.curriculumCourse.create({ data: { curriculumId: blueprint.id, programmeId: profile.programmeId, semesterSlotId: slot.id, level, creditUnits: 3, courseId: b.course.id } });
  const { saveCurriculumAssignments } = await import("@/services/e-learning/academic-administration/periods.service");
  await saveCurriculumAssignments(asDapu(b.institutionId), b.ctx.session!.id, levels.map(level => ({ level, curriculumId: blueprint.id })));
  const allocation = await scopeB.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: blueprint.id, level: 100 } });
  const offering = await scopeB.db.courseOffering.create({ data: { curriculumCourseId: allocation.id, semesterId: b.ctx.semester!.id, lecturers: { create: { facultyUserId: b.lecturerId, role: "COORDINATOR" } } } });
  const classB = await startClass(scopeB, b.lecturerId, offering.id);
  assert.equal(classB.institutionId, b.institutionId);

  // A's users get "not found" for B's class, whatever they try.
  await assert.rejects(getClassroomState(scopeA, { id: a.studentId, role: "student" }, classB.id), notFound);
  await assert.rejects(getClassroomState(scopeA, { id: a.lecturerId, role: "faculty" }, classB.id), notFound);
  await assert.rejects(askQuestion(scopeA, a.studentId, classB.id, "Hello?"), notFound);
  assert.ok((await listStudentClassrooms(scopeA, a.studentId, a.ctx)).every((c) => c.liveSessionId !== classB.id));

  // Tokens: none for another school's class, and the room name carries the school.
  const saved = { url: process.env.LIVEKIT_URL, key: process.env.LIVEKIT_API_KEY, secret: process.env.LIVEKIT_API_SECRET };
  process.env.LIVEKIT_URL = "wss://livekit.example.test"; process.env.LIVEKIT_API_KEY = "test-key"; process.env.LIVEKIT_API_SECRET = "test-secret-test-secret-test-secret";
  try {
    await assert.rejects(createJoinToken(scopeA, { id: a.lecturerId, role: "faculty" }, classB.id), notFound);
    const { token } = await createJoinToken(scopeB, { id: b.lecturerId, role: "faculty" }, classB.id);
    const grant = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as { video: { room: string } };
    assert.equal(grant.video.room, `${b.institutionId}:${classB.id}`);
  } finally {
    process.env.LIVEKIT_URL = saved.url; process.env.LIVEKIT_API_KEY = saved.key; process.env.LIVEKIT_API_SECRET = saved.secret;
    await scopeB.db.classroomSession.deleteMany({ where: { courseOfferingId: offering.id } });
    await scopeB.db.courseOfferingLecturer.deleteMany({ where: { courseOfferingId: offering.id } });
    await scopeB.db.courseOffering.delete({ where: { id: offering.id } });
    await scopeB.db.curriculumAssignment.deleteMany({ where: { curriculumId: blueprint.id } });
    await scopeB.db.curriculumCourse.deleteMany({ where: { curriculumId: blueprint.id } });
    await scopeB.db.curriculum.delete({ where: { id: blueprint.id } });
  }
});

// Phase 2 step 13: Stewart chat.
it("Stewart conversations and study context stay in their own school", async () => {
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  const notFound = { status: 404 };
  const conversationB = await scopeB.db.chatConversation.create({ data: {
    userId: b.studentId, clientKey: `b-${world.tag}`, title: "B chat", courseId: b.course.id, offeringId: b.offering.id, courseCode: b.course.code, weekNumber: 1,
  } });
  assert.equal(conversationB.institutionId, b.institutionId);
  assert.equal((await ownedConversation(scopeB, b.studentId, conversationB.id)).id, conversationB.id);
  // Even with the right user ID, A's client can't see or delete B's conversation.
  await assert.rejects(ownedConversation(scopeA, b.studentId, conversationB.id), notFound);
  await assert.rejects(deleteConversation(scopeA, b.studentId, conversationB.id), notFound);
  assert.deepEqual((await listConversations(scopeA, b.studentId, {})).conversations, []);
  // B's course isn't a study context in A.
  await assert.rejects(attachmentContext(scopeA, b.studentId, { courseId: b.course.id, weekNumber: 1 }), notFound);
});

// Phase 2 step 14: revision questions.
it("revision questions and cards stay in their own school, and the same question can exist in both", async (t) => {
  // Cards are checked for teaching evidence only with the workspace on; the test must not depend on the machine's .env.
  const workspace = process.env.REVISION_WORKSPACE_ENABLED;
  process.env.REVISION_WORKSPACE_ENABLED = "true";
  t.after(() => { if (workspace === undefined) delete process.env.REVISION_WORKSPACE_ENABLED; else process.env.REVISION_WORKSPACE_ENABLED = workspace; });
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  const notFound = { status: 404 };
  const seed = async (school: typeof a, scope: typeof scopeA) => {
    const material = await scope.db.courseMaterial.create({ data: {
      courseOfferingId: school.offering.id, uploadedByFacultyUserId: school.lecturerId, title: "Revision notes", type: "NOTES", startWeek: 1, endWeek: 1,
      fileName: "notes.pdf", mimeType: "application/pdf", fileSize: 1000, storageBucket: "test", storagePath: `rev-${school.institutionId}-${world.tag}`, aiIngestStatus: "INGESTED",
    } });
    // Same names in both schools, so the concept and question keys are identical too.
    const concept = await scope.db.revisionConcept.create({ data: {
      materialId: material.id, externalId: `rev-${world.tag}`, title: "Discriminants", description: "Same concept.", learningObjective: "Recall it.",
      conceptKey: `rev-key-${world.tag}`, subject: world.names, curriculum: world.names, level: "100", topic: "Revision notes",
    } });
    const question = await scope.db.revisionQuestion.create({ data: {
      conceptId: concept.id, scopeKey: `rev-scope-${world.tag}`, canonicalHash: `rev-hash-${world.tag}`, canonicalText: "same question", type: "short_answer",
      stem: "Same question?", options: [], correctAnswer: "Yes", explanation: "Because.", difficulty: 0.5, bloomLevel: "remember", tags: [],
      subject: world.names, curriculum: world.names, level: "100", topic: "Revision notes", language: "en", conceptTitle: "Discriminants", learningObjective: "Recall it.",
    } });
    const card = await scope.db.revisionStudentCard.create({ data: { studentId: school.studentId, questionId: question.id, schedulerVersion: "test", state: {}, dueAt: new Date(Date.now() - 60000) } });
    const attempt = await scope.db.revisionPracticeAttempt.create({ data: { studentId: school.studentId, conceptId: concept.id, requestKey: `rev-${school.institutionId}-${world.tag}`, requestHash: "fixture", question: {} } });
    const event = await scope.db.revisionTeachingEvent.create({ data: { studentId: school.studentId, conceptId: concept.id, practiceAttemptId: attempt.id, context: {}, taughtSummary: "Taught." } });
    return { question, card, event };
  };
  const inA = await seed(a, scopeA), inB = await seed(b, scopeB);
  assert.equal(inA.question.institutionId, a.institutionId);
  assert.equal(inB.question.institutionId, b.institutionId);
  assert.equal(inA.question.canonicalHash, inB.question.canonicalHash);

  // B's card is invisible from A, even with B's student ID.
  await assert.rejects(revealRevisionCard(scopeA, b.studentId, inB.card.id), notFound);
  assert.deepEqual(await dueRevisionCards(scopeA, b.studentId), []);
  // This ownership-only fixture has no passed teaching evidence or published governance.
  assert.deepEqual(await dueRevisionCards(scopeB, b.studentId), []);
  assert.deepEqual(await scopeB.db.revisionStudentCard.findMany({ where: { studentId: b.studentId }, select: { id: true } }), [{ id: inB.card.id }]);

  // Webhook deliveries take the school from our own teaching event, so B's event can't be validated on A's client.
  assert.equal(await schoolOfRow("revisionTeachingEvent", inB.event.id), b.institutionId);
  assert.equal(await schoolOfRow("revisionReceipt", `teach_unknown-${world.tag}`), null);
  // On A's client B's event is refused exactly like an event that doesn't exist anywhere.
  const delivery = (teachingEventId: string) => ({ event_id: `e-${world.tag}`, teaching_event_id: teachingEventId, student_id: b.studentId, occurred_at: new Date().toISOString(), context: {}, taught_summary: "Taught.", questions: [] }) as never;
  const unknown = await validateTeachingDelivery(scopeA, delivery(`missing-${world.tag}`)).then(() => null, (error: unknown) => error as { status: number; code: string; message: string });
  assert.ok(unknown && unknown.status === 400 && unknown.code === "TEACHING_EVENT_MISMATCH");
  await assert.rejects(validateTeachingDelivery(scopeA, delivery(inB.event.id)), { status: unknown.status, code: unknown.code, message: unknown.message });
});

// Phase 2 step 15: learning AI.
it("learning snapshots and AI call logs stay in their own school", async () => {
  const { a, b } = world;
  const scopeOf = (institutionId: string) => ({ institutionId, db: scopeAcademicDatabase(institutionId) });
  const scopeA = scopeOf(a.institutionId), scopeB = scopeOf(b.institutionId);
  await scopeB.db.learningSnapshot.create({ data: {
    studentId: b.studentId, offeringId: b.offering.id, snapshot: { schema_version: "1", concepts: [{ concept_id: "b-only" }] }, version: 1, preparedVersion: 1, preparedAt: new Date(), dirty: false,
  } });
  const fromB = await preparedLearningSnapshot(scopeB, b.studentId, b.offering.id);
  assert.equal(fromB.stale, false);
  // A's client finds no snapshot at all for B's student and offering.
  const fromA = await preparedLearningSnapshot(scopeA, b.studentId, b.offering.id);
  assert.equal(fromA.stale, true);
  assert.deepEqual((fromA as unknown as { concepts: unknown[] }).concepts, []);

  // Call logs are saved with the school whose client made the call.
  const requestId = `call-${world.tag}`;
  await learningCallStore(scopeA.db).claim({ requestId, operation: "NEXT_ACTION", requestHash: "a".repeat(64), studentId: a.studentId, courseId: a.course.id, status: "PENDING" });
  assert.equal((await elearningDb.aiCallLog.findUniqueOrThrow({ where: { requestId } })).institutionId, a.institutionId);
  assert.equal(await scopeB.db.aiCallLog.count({ where: { requestId } }), 0);
  assert.equal(await schoolOfRow("learningLessonRun", `missing-${world.tag}`), null);
});

// Phase 2 step 16: pages that read directly (here, the shared offering detail).
it("an offering's detail page is found only in its own school", async () => {
  const { a, b } = world;
  const scopeA = { institutionId: a.institutionId, db: scopeAcademicDatabase(a.institutionId) };
  const scopeB = { institutionId: b.institutionId, db: scopeAcademicDatabase(b.institutionId) };
  await assert.rejects(getOfferingDetail(scopeA, b.offering.id), { status: 404 });
  assert.ok(await getOfferingDetail(scopeB, b.offering.id));
});
