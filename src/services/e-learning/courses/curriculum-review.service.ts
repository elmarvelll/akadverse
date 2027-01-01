// src/services/e-learning/courses/curriculum-review.service.ts
//
// HOD side of the Course Structure workflow: department-scoped reads, and approve (= publish) / return a structure.
// DAPU's half lives in src/services/dapu/e-learning/curriculum/.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { operationalCurriculum } from "@/services/e-learning/shared/curriculum/operational-context";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { notifyUsers } from "@/services/e-learning/shared/identity";
import type { CurriculumStatus, HodProfile } from "@/generated/prisma-elearning";
import { levelAdvisorChecklist } from "@/services/e-learning/shared/curriculum/level-advisor-checklist";

// Department scope is enforced here, on the server, for every HOD read/write.
export async function getCurriculumForHod(scope: AcademicScope, hod: HodProfile, curriculumId: string) {
  const c = await scope.db.curriculum.findUnique({
    where: { id: curriculumId },
    include: { programme: { include: { department: true } }, semester: true, academicSession: true, courses: { include: { course: true }, orderBy: [{ level: "asc" }, { course: { code: "asc" } }] } },
  });
  if (!c) throw notFound("Curriculum not found.");
  const operational = operationalCurriculum(c);
  if (operational.programme.departmentId !== hod.departmentId) throw forbidden("This curriculum belongs to another department.");
  return operational;
}

// The HOD's structures, department-scoped on the server. Each carries a per-level summary
// (courses + units per level). Optional filters: programme (must be in the HOD's department)
// and level (structures that contain courses at that level). Filter options come from the
// database too, so a HOD only ever sees their own department's programmes and levels.
const HOD_VISIBLE: CurriculumStatus[] = ["PENDING_HOD", "RETURNED", "APPROVED", "PUBLISHED"];

export async function listCurriculaForHod(scope: AcademicScope, hod: HodProfile, filter: { programmeId?: string; level?: number } = {}) {
  const visible = { programme: { departmentId: hod.departmentId }, status: { in: HOD_VISIBLE } };
  const [rows, programmes, levelRows] = await Promise.all([
    scope.db.curriculum.findMany({
      where: {
        ...visible,
        ...(filter.programmeId ? { programmeId: filter.programmeId } : {}),
        ...(filter.level ? { courses: { some: { level: filter.level } } } : {}),
      },
      include: { programme: true, semester: true, academicSession: true, courses: { select: { level: true, creditUnits: true } } },
      orderBy: [{ passedToHodAt: "desc" }],
    }),
    scope.db.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }),
    scope.db.curriculumCourse.findMany({ where: { curriculum: visible }, distinct: ["level"], select: { level: true }, orderBy: { level: "asc" } }),
  ]);
  const structures = rows.map(operationalCurriculum).map((c) => {
    const levels = [...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b);
    return {
      ...c,
      totalCourses: c.courses.length,
      totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0),
      byLevel: levels.map((level) => {
        const at = c.courses.filter((x) => x.level === level);
        return { level, courses: at.length, units: at.reduce((n, x) => n + x.creditUnits, 0) };
      }),
    };
  });
  return { structures, programmes, levels: levelRows.map((l) => l.level) };
}

// HOD approval IS the publication: DAPU -> HOD -> students. Approving sets the structure to
// PUBLISHED, which is what makes it the curriculum students register from — there is no further
// DAPU step. Every level needs a Level Advisor first (spec §25). One transaction: this structure
// becomes PUBLISHED and any earlier published version of the same programme/session/semester is
// archived (kept as history, never deleted). DAPU is told.
export async function hodApproveCurriculum(scope: AcademicScope, hod: HodProfile, curriculumId: string) {
  const c = await getCurriculumForHod(scope, hod, curriculumId);
  if (c.status !== "PENDING_HOD") throw conflict("This curriculum isn't awaiting HOD review.");
  const missing = (await levelAdvisorChecklist(scope, c.id)).filter((x) => !x.assigned);
  if (missing.length) throw badRequest(`Assign a Level Advisor for ${missing.map((m) => `${m.level} Level`).join(", ")} first.`);
  const now = new Date();
  await scope.db.$transaction(async (tx) => {
    const { count } = await tx.curriculum.updateMany({
      where: { id: c.id, status: "PENDING_HOD" },
      data: { status: "PUBLISHED", approvedByUserId: hod.userId, approvedAt: now, publishedAt: now, hodNote: null },
    });
    if (count !== 1) throw conflict("This curriculum was just updated by someone else.");
    await tx.curriculum.updateMany({
      where: { programmeId: c.programmeId, academicSessionId: c.academicSessionId, semesterId: c.semesterId, status: "PUBLISHED", id: { not: c.id } },
      data: { status: "ARCHIVED" },
    });
  });
  await notifyUsers([c.createdByUserId], {
    type: "CURRICULUM_PUBLISHED",
    title: "Course structure approved and published",
    message: `${c.programme.name} — ${c.academicSession.name} ${c.semester.name} was approved by the HOD and is now available to students.`,
    link: `/dapu/e-learning/course-structure/review?curriculum=${c.id}`,
  });
}

// HOD sends the structure back to DAPU with a note (department-scoped). DAPU is told;
// editing the structure makes it a draft again, then it is re-saved and re-published.
export async function hodReturnCurriculum(scope: AcademicScope, hod: HodProfile, curriculumId: string, note: string) {
  const c = await getCurriculumForHod(scope, hod, curriculumId);
  const text = note.trim();
  if (!text) throw badRequest("Tell DAPU what needs to change.");
  if (c.status !== "PENDING_HOD") throw conflict("This curriculum isn't awaiting HOD review.");
  const { count } = await scope.db.curriculum.updateMany({ where: { id: c.id, status: "PENDING_HOD" }, data: { status: "RETURNED", hodNote: text } });
  if (count !== 1) throw conflict("This curriculum was just updated by someone else.");
  await notifyUsers([c.createdByUserId], {
    type: "CURRICULUM_RETURNED",
    title: "Course structure returned by HOD",
    message: `${c.programme.name} — ${c.academicSession.name} ${c.semester.name} was returned: ${text}`,
    link: `/dapu/e-learning/course-structure/review?curriculum=${c.id}`,
  });
}

/** Department-scoped read of level-wide assignments; institutional blueprints are never treated as programme-owned legacy structures. */
export async function assignedDepartmentCurriculum(scope: AcademicScope, hod: HodProfile, filter: { programmeId?: string; level?: number } = {}) {
  const assignments = await scope.db.curriculumAssignment.findMany({ where: { academicSession: { isCurrent: true, completedAt: null }, ...(filter.level ? { level: filter.level } : {}) }, select: { level: true, curriculumId: true, academicSession: { select: { name: true } }, curriculum: { select: { name: true, version: true } } } });
  if (!assignments.length) return [];
  const allocations = await scope.db.curriculumCourse.findMany({ where: { isActive: true, programme: { departmentId: hod.departmentId }, ...(filter.programmeId ? { programmeId: filter.programmeId } : {}), OR: assignments.map(a => ({ curriculumId: a.curriculumId, level: a.level })) }, include: { programme: { select: { name: true } }, semesterSlot: { select: { name: true } }, course: { select: { code: true, title: true } } }, orderBy: [{ level: "asc" }, { programme: { name: "asc" } }, { course: { code: "asc" } }] });
  return allocations.map(a => { const assignment = assignments.find(row => row.level === a.level && row.curriculumId === a.curriculumId)!; return { id: a.id, level: a.level, curriculum: `${assignment.curriculum.name} · V${assignment.curriculum.version}`, session: assignment.academicSession.name, programme: a.programme?.name ?? "Unavailable", semester: a.semesterSlot?.name ?? "Unavailable", code: a.course.code, title: a.course.title, creditUnits: a.creditUnits }; });
}
