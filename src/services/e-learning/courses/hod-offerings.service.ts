import { operationalWrite } from "../academic-administration/operational-write";
// src/services/e-learning/courses/hod-offerings.service.ts
//
// HOD — assign lecturers to the courses of an APPROVED (published) course structure.
//
//   published CurriculumCourse -> CourseOffering (created on first assignment)
//     -> CourseOfferingLecturer rows: any number of LECTURERs and at most one COORDINATOR
//
// The coordinator is also one of the offering's lecturers (a single row with role COORDINATOR).
// The semester-specific CourseOffering — never the reusable Course — owns the lecturers and the
// materials, so nothing leaks between sessions/semesters. Every id from the browser is
// re-validated against the HOD's own department; nothing is trusted.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { offeringForCurrentAllocation } from "../academic-administration/curriculum-resolution";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { fullName, resolveIdentities } from "@/services/e-learning/shared/identity";
import type { HodProfile } from "@/generated/prisma-elearning";

// Only courses of a PUBLISHED structure in the HOD's department can be assigned.
async function scopedCurriculumCourse(scope: AcademicScope, hod: HodProfile, curriculumCourseId: string) {
  const cc = await scope.db.curriculumCourse.findUnique({
    where: { id: curriculumCourseId },
    include: { programme: true, curriculum: { include: { programme: true } }, course: true },
  });
  if (!cc) throw notFound("Course not found.");
  if ((cc.programme ?? cc.curriculum.programme)?.departmentId !== hod.departmentId) throw forbidden("That course isn't in your department.");
  if (cc.curriculum.status !== "PUBLISHED") throw conflict("Lecturers can only be assigned to courses of an approved (published) course structure.");
  return cc;
}

async function departmentFaculty(scope: AcademicScope, hod: HodProfile, facultyUserId: string) {
  const f = await scope.db.facultyProfile.findUnique({ where: { userId: facultyUserId } });
  if (!f || f.departmentId !== hod.departmentId) throw badRequest("Choose a faculty member from your department.");
  return f;
}

const offeringFor = offeringForCurrentAllocation;

export async function assignLecturer(scope: AcademicScope, hod: HodProfile, curriculumCourseId: string, facultyUserId: string) {
  await scopedCurriculumCourse(scope, hod, curriculumCourseId);
  await departmentFaculty(scope, hod, facultyUserId);
  const offering = await offeringFor(scope, curriculumCourseId);
  try {
    await scope.db.courseOfferingLecturer.create({ data: { courseOfferingId: offering.id, facultyUserId, role: "LECTURER" } });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("That faculty member is already assigned to this course.");
    throw e;
  }
}

// Make someone the coordinator: they are added as a lecturer if needed, and any previous coordinator
// becomes a normal lecturer — atomically, so there is never more than one (the DB also enforces it).
export async function setCoordinator(scope: AcademicScope, hod: HodProfile, curriculumCourseId: string, facultyUserId: string) {
  await scopedCurriculumCourse(scope, hod, curriculumCourseId);
  await departmentFaculty(scope, hod, facultyUserId);
  const offering = await offeringFor(scope, curriculumCourseId);
  await scope.db.$transaction(async (tx) => {
    await tx.courseOfferingLecturer.updateMany({ where: { courseOfferingId: offering.id, role: "COORDINATOR", facultyUserId: { not: facultyUserId } }, data: { role: "LECTURER" } });
    await tx.courseOfferingLecturer.upsert({
      where: { courseOfferingId_facultyUserId: { courseOfferingId: offering.id, facultyUserId } },
      update: { role: "COORDINATOR" },
      create: { courseOfferingId: offering.id, facultyUserId, role: "COORDINATOR" },
    });
  });
}

export async function removeLecturer(scope: AcademicScope, hod: HodProfile, courseOfferingLecturerId: string) {
  const row = await scope.db.courseOfferingLecturer.findUnique({
    where: { id: courseOfferingLecturerId },
    include: { courseOffering: { include: { curriculumCourse: { include: { programme: true, curriculum: { include: { programme: true } } } } } } },
  });
  if (!row) throw notFound("That assignment doesn't exist.");
  if ((row.courseOffering.curriculumCourse.programme ?? row.courseOffering.curriculumCourse.curriculum.programme)?.departmentId !== hod.departmentId) throw forbidden("That course isn't in your department.");
  const semesterId = row.courseOffering.semesterId ?? row.courseOffering.curriculumCourse.curriculum.semesterId;
  const semester = semesterId ? await scope.db.semester.findUnique({ where: { id: semesterId } }) : null;
  if (!semester) throw conflict("The teaching period could not be resolved.");
  await operationalWrite(scope, semester.academicSessionId, semester.id, tx => tx.courseOfferingLecturer.delete({ where: { id: row.id } }));
}

// Everything the Assign Lecturers page needs — published courses in the HOD's department,
// filterable by session, semester, programme and level, with their current lecturers.
export async function listAssignableCourses(scope: AcademicScope, hod: HodProfile, f: { sessionId?: string; semesterId?: string; programmeId?: string; level?: number }) {
  const [sessions, programmes, facultyProfiles] = await Promise.all([
    scope.db.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true, semesters: { orderBy: { sequence: "asc" }, select: { id: true, name: true, isCurrent: true } } } }),
    scope.db.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }),
    scope.db.facultyProfile.findMany({ where: { departmentId: hod.departmentId }, select: { userId: true } }),
  ]);
  const session = sessions.find((s) => s.id === f.sessionId) ?? sessions.find((s) => s.isCurrent) ?? sessions[0] ?? null;
  const semester = session?.semesters.find((s) => s.id === f.semesterId) ?? null; // "" = all semesters of the session

  const assignments = session ? await scope.db.curriculumAssignment.findMany({ where: { academicSessionId: session.id }, select: { level: true, curriculumId: true } }) : [];
  const rows = session ? await scope.db.curriculumCourse.findMany({
    where: {
      ...(f.level ? { level: f.level } : {}),
      OR: [
        { programme: { departmentId: hod.departmentId }, ...(f.programmeId ? { programmeId: f.programmeId } : {}), curriculum: { status: "PUBLISHED" }, AND: [{ OR: assignments.length ? assignments.map(a => ({ level: a.level, curriculumId: a.curriculumId })) : [{ id: "__unassigned__" }] }], ...(semester ? { semesterSlot: { name: semester.name } } : {}) },
        ...(!assignments.length ? [{ curriculum: { status: "PUBLISHED" as const, programme: { departmentId: hod.departmentId }, academicSessionId: session.id, ...(semester ? { semesterId: semester.id } : {}), ...(f.programmeId ? { programmeId: f.programmeId } : {}) } }] : []),
      ],
    },
    include: { course: true, programme: true, semesterSlot: true, curriculum: { include: { programme: true, semester: true, academicSession: true } }, offerings: { where: { OR: [{ semester: { academicSessionId: session.id, ...(semester ? { id: semester.id } : {}) } }, { semesterId: null }] }, include: { lecturers: { orderBy: { createdAt: "asc" } } } } },
    orderBy: [{ level: "asc" }, { course: { code: "asc" } }],
  }) : [];
  const names = await resolveIdentities([...facultyProfiles.map(p => p.userId), ...rows.flatMap(r => r.offerings.flatMap(o => o.lecturers.map(l => l.facultyUserId)))]);
  const faculty = facultyProfiles.map(p => ({ userId: p.userId, name: fullName(names.get(p.userId)) })).sort((a, b) => a.name.localeCompare(b.name));
  return { sessions, programmes, faculty, session, semester, levels: [...new Set(rows.map(r => r.level))].sort((a, b) => a - b), courses: rows.map(r => ({
    curriculumCourseId: r.id, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType, level: r.level,
    programme: `${(r.programme ?? r.curriculum.programme)?.name ?? "Unavailable"} (${(r.programme ?? r.curriculum.programme)?.code ?? ""})`, semester: r.semesterSlot?.name ?? r.curriculum.semester?.name ?? "Unavailable", session: session?.name ?? "Unavailable",
    lecturers: r.offerings.flatMap(o => o.lecturers.map(l => ({ id: l.id, facultyUserId: l.facultyUserId, name: fullName(names.get(l.facultyUserId)), role: l.role }))),
  })) };
}
