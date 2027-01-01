// tests/helpers/elearning-fixtures.ts
//
// A minimal, self-contained E-Learning world in the local test database: one programme, one course offered this
// semester with an assigned lecturer, and one student with an APPROVED registration for it. Everything is uniquely
// named per call, and tests pass the academic context explicitly instead of depending on "the current session".
// Everything belongs to one synthetic school with its own workspace: records with no parent (session, college,
// course) are given its ID, as the DAPU's verified membership gives it in the app; the rest take it from their
// parents through the ownership guard.

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { createTestInstitution } from "./institution-fixtures";

const uid = () => randomUUID().slice(0, 8);

// `school`: an existing Core institution to own the scenario (it gets a workspace); the shared fixture school otherwise.
// `names`: use it in every name and code instead of a random tag, so two schools can share them (IDs stay unique).
// `institutionalIdentity` (default on): give the lecturers and students verified accounts in the school. The school's
// academic client refuses user IDs that aren't its members (phase 2), so writes that name them need it.
export async function courseScenario({ institutionalIdentity = true, school: given, names, semesterName = "First" }: { institutionalIdentity?: boolean; school?: { id: string }; names?: string; semesterName?: string } = {}) {
  const id = uid();
  const tag = names ?? id;
  // Synthetic academic fixtures use their own stable identity, not a global workspace key.
  const school = given ? await withWorkspace(given) : await fixtureSchool();
  const institution = institutionalIdentity ? school : null;
  const institutionId = school.id;
  const identity = async (id: string, role: "student" | "faculty") => institution ? prisma.user.create({ data: {
    id, email: `${id}@legacy.example.test`, firstName: "Synthetic", lastName: "Academic", password: "test-only", role,
    institutionMembership: { create: { institutionId: institution.id, requestedRole: role, emailVerifiedAt: new Date() } },
  } }) : Promise.resolve(null);
  const session = await elearningDb.academicSession.findFirst({ where: { institutionId, isCurrent: true } }) ?? await elearningDb.academicSession.create({ data: { institutionId, name: `T-${tag}`, startYear: 2026, endYear: 2027, isCurrent: true } });
  const semester = await elearningDb.semester.findFirst({ where: { academicSessionId: session.id, isCurrent: true } }) ?? await elearningDb.semester.create({
    data: { academicSessionId: session.id, name: semesterName, sequence: 1, isCurrent: true, startDate: new Date("2026-09-07T00:00:00Z"), endDate: new Date("2026-12-18T00:00:00Z") },
  });
  const college = await elearningDb.college.create({ data: { institutionId, name: `College ${tag}`, code: `C${tag}` } });
  const department = await elearningDb.department.create({ data: { collegeId: college.id, name: `Dept ${tag}`, code: `D${tag}` } });
  const programme = await elearningDb.programme.create({ data: { departmentId: department.id, name: `Programme ${tag}`, code: `P${tag}` } });
  const course = await elearningDb.course.create({ data: { institutionId, code: `TST ${tag}`, title: "Test Course", creditUnits: 3 } });
  const curriculum = await elearningDb.curriculum.create({
    data: { programmeId: programme.id, academicSessionId: session.id, semesterId: semester.id, name: `Cur ${tag}`, status: "PUBLISHED", createdByUserId: "test" },
  });
  const curriculumCourse = await elearningDb.curriculumCourse.create({ data: { curriculumId: curriculum.id, courseId: course.id, level: 100, creditUnits: 3 } });
  const offering = await elearningDb.courseOffering.create({ data: { curriculumCourseId: curriculumCourse.id } });

  const lecturerId = `lec-${id}`;
  const otherLecturerId = `lec-other-${id}`;
  await identity(lecturerId, "faculty");
  await identity(otherLecturerId, "faculty");
  await elearningDb.facultyProfile.create({ data: { userId: lecturerId, departmentId: department.id } });
  await elearningDb.facultyProfile.create({ data: { userId: otherLecturerId, departmentId: department.id } });
  await elearningDb.courseOfferingLecturer.create({ data: { courseOfferingId: offering.id, facultyUserId: lecturerId, role: "COORDINATOR" } });

  const makeStudent = async (registered: "APPROVED" | "PENDING_HOD" | null) => {
    const userId = `stu-${uid()}`;
    await identity(userId, "student");
    await elearningDb.studentProfile.create({ data: { userId, departmentId: department.id, programmeId: programme.id, level: 100, admissionSessionId: session.id } });
    if (registered) {
      const key = { type: "COURSE_REGISTRATION" as const, academicSessionId: session.id, semesterId: semester.id };
      const previous = await elearningDb.academicTimeFrame.findUnique({ where: { type_academicSessionId_semesterId: key } });
      const temporary = previous ? null : await elearningDb.academicTimeFrame.create({data:{...key,institutionId,startDate:new Date(Date.now()-60000),endDate:new Date(Date.now()+3600000)}});
      try { await elearningDb.courseRegistration.create({
        data: { studentUserId: userId, academicSessionId: session.id, semesterId: semester.id, status: registered, items: { create: [{ courseId: course.id }] } },
      }); } finally { if (temporary) await elearningDb.academicTimeFrame.delete({where:{id:temporary.id}}); }
    }
    return userId;
  };

  return {
    institutionId,
    ctx: { session, semester } as CurrentAcademicContext,
    course,
    offering,
    lecturerId,
    otherLecturerId,
    studentId: await makeStudent("APPROVED"),
    makeStudent,
  };
}

/**
 * Two schools, A and B, with the same names everywhere: college, department, programme, course code, session and
 * semester names, and the same matric number and staff ID. Each has a lecturer and a student with verified
 * memberships, E-Learning switched on and a ready workspace. Call removeTestData(tag) when done.
 */
export async function twoSchoolScenario() {
  const tag = uid();
  const names = `SAME-${tag}`;
  const school = async (label: string) => {
    const institution = await createTestInstitution(tag, label, { elearningEnabled: true });
    const scenario = await courseScenario({ school: institution, names, institutionalIdentity: true });
    await elearningDb.academicWorkspace.update({ where: { institutionId: institution.id }, data: { isReady: true } });
    await elearningDb.studentProfile.update({ where: { userId: scenario.studentId }, data: { matricNumber: `MAT/${names}` } });
    await elearningDb.facultyProfile.update({ where: { userId: scenario.lecturerId }, data: { staffId: `STF/${names}` } });
    return { ...scenario, institution };
  };
  return { tag, names, a: await school("same-a"), b: await school("same-b") };
}

/**
 * A verified account in the school, for someone whose ID a school's client writes (a HOD approving, a DAPU saving).
 * The school's academic client refuses user IDs that aren't its members (phase 2). Removed with the school's users.
 */
export async function memberAccount(institutionId: string, role: "faculty" | "dapu" | "student", id = `${role}-${uid()}`) {
  await prisma.user.create({ data: {
    id, email: `${id}@legacy.example.test`, firstName: "Synthetic", lastName: "Member", password: "test-only", role,
    institutionMembership: { create: { institutionId, requestedRole: role, emailVerifiedAt: new Date() } },
  } });
  return id;
}

/** The synthetic school all fixtures belong to, and its E-Learning workspace. */
export async function fixtureSchool() {
  const school = await prisma.institution.upsert({
    where: { identityKey: "TEST:academic-fixtures" }, update: { elearningEnabled: true }, create: {
      name: "Synthetic academic workspace", identityKey: "TEST:academic-fixtures", slug: "test-academic-fixtures", country: "Nigeria", countryCode: "NG",
      defaultDomain: "legacy.example.test", discoveredDomains: [], isApproved: true, elearningEnabled: true,
    },
  });
  return withWorkspace(school);
}

async function withWorkspace<T extends { id: string }>(school: T) {
  // Ready: fixture schools are fully set up, so requireAcademicContext() lets their users in.
  await elearningDb.academicWorkspace.upsert({ where: { institutionId: school.id }, create: { institutionId: school.id, isReady: true }, update: { isReady: true } });
  return school;
}

/** A course with one ingested material and concept; `newEvent()` makes a fresh teaching event for its student. */
export async function teachingEventScenario() {
  const scenario = await courseScenario();
  const material = await elearningDb.courseMaterial.create({ data: {
    courseOfferingId: scenario.offering.id, uploadedByFacultyUserId: scenario.lecturerId, title: "Fixture notes", type: "NOTES", startWeek: 1, endWeek: 1,
    fileName: "notes.pdf", mimeType: "application/pdf", fileSize: 1000, storageBucket: "test", storagePath: randomUUID(), aiIngestStatus: "INGESTED",
  } });
  const concept = await elearningDb.revisionConcept.create({ data: {
    materialId: material.id, externalId: `fixture-${uid()}`, title: "Fixture concept", description: "A fixture concept.", learningObjective: "Recall the fixture.",
    conceptKey: `fixture-${uid()}`, subject: "Fixture", curriculum: "Fixture", level: "100", topic: "Fixture",
  } });
  const newEvent = async () => {
    const attempt = await elearningDb.revisionPracticeAttempt.create({ data: { studentId: scenario.studentId, conceptId: concept.id, requestKey: randomUUID(), requestHash: "fixture", question: {} } });
    return elearningDb.revisionTeachingEvent.create({ data: { studentId: scenario.studentId, conceptId: concept.id, practiceAttemptId: attempt.id, context: {}, taughtSummary: "Fixture." } });
  };
  return { ...scenario, material, concept, newEvent };
}
