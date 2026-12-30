import { withAcademicPeriod } from "../academic-administration/periods.service";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { validateCourseOwnership } from "./course-structure.service";

// Check every direct Course relation, including cascades, before allowing a permanent deletion.
export const COURSE_USAGE_SELECT = {
  assignments: true, learningResources: true, syllabuses: true, registrationItems: true,
  results: true, timetableEntries: true, curriculumCourses: true,
} as const;

export async function listManagedCourses(scope: AcademicScope) {
  const courses = await scope.db.course.findMany({
    select: {
      id: true, code: true, title: true, creditUnits: true, description: true,
      departmentId: true, programmeId: true, isActive: true,
      department: { select: { name: true } },
      programme: { select: { id: true, code: true, name: true } },
      _count: { select: COURSE_USAGE_SELECT },
      curriculumCourses: { select: { level: true, curriculumId: true, programme: { select: { id: true, code: true, name: true } } } },
    },
    orderBy: { code: "asc" },
  });
  const ids = courses.map(course => course.id);
  const legacyIds = [...new Set(courses.flatMap(course => course.curriculumCourses.filter(row => !row.programme).map(row => row.curriculumId)))];
  const [conversations, aiCalls, lessons, legacy] = await Promise.all([
    ids.length ? scope.db.chatConversation.groupBy({ by: ["courseId"], where: { courseId: { in: ids } }, _count: true }) : [],
    ids.length ? scope.db.aiCallLog.groupBy({ by: ["courseId"], where: { courseId: { in: ids } }, _count: true }) : [],
    ids.length ? scope.db.learningLessonRun.groupBy({ by: ["courseId"], where: { courseId: { in: ids } }, _count: true }) : [],
    legacyIds.length ? scope.db.curriculum.findMany({ where: { id: { in: legacyIds } }, select: { id: true, programme: { select: { id: true, code: true, name: true } } } }) : [],
  ]);
  const legacyProgrammes = new Map(legacy.map(row => [row.id, row.programme]));
  const conversationCounts = new Map(conversations.map(row => [row.courseId, row._count]));
  const aiCallCounts = new Map(aiCalls.map(row => [row.courseId, row._count]));
  const lessonCounts = new Map(lessons.map(row => [row.courseId, row._count]));
  return courses.map(course => {
    const { _count, curriculumCourses, ...details } = course;
    const references = {
      ..._count,
      conversations: conversationCounts.get(course.id) ?? 0,
      aiCalls: aiCallCounts.get(course.id) ?? 0,
      learningLessons: lessonCounts.get(course.id) ?? 0,
    };
    const placements = new Map<string, { level: number; curriculum: { programme: { id: string; name: string; code: string } } }>();
    for (const row of curriculumCourses) {
      const programme = row.programme ?? legacyProgrammes.get(row.curriculumId);
      if (programme) placements.set(JSON.stringify([programme.id, row.level]), { level: row.level, curriculum: { programme } });
    }
    return { ...details, curriculumCourses: [...placements.values()], references, canDelete: Object.values(references).every(count => count === 0) };
  });
}

export type CourseChanges = { code: string; title: string; creditUnits: number; departmentId: string | null; programmeId?: string | null; description: string };
export async function editCourse(scope: AcademicScope, id: string, changes: CourseChanges) {
  const code = changes.code.trim().replace(/\s+/g, " ").toUpperCase();
  const title = changes.title.trim();
  if (!code || code.length > 40 || !title || title.length > 300) throw badRequest("Enter a course code (up to 40 characters) and title (up to 300 characters).");
  if (!Number.isInteger(changes.creditUnits) || changes.creditUnits < 0 || changes.creditUnits > 30) throw badRequest("Credit units must be a whole number from 0 to 30.");
  const current = await scope.db.course.findUnique({ where: { id }, select: { id: true, programmeId: true } });
  if (!current) throw notFound("Course not found.");
  await validateCourseOwnership(scope, { ...changes, programmeId: changes.programmeId === undefined ? current.programmeId : changes.programmeId });
  const duplicate = await scope.db.course.findUnique({ where: { institutionId_code: { institutionId: scope.institutionId, code } }, select: { id: true } });
  if (duplicate && duplicate.id !== id) throw conflict("Another course at your institution already uses that code.");
  try {
    return await withAcademicPeriod(scope, async tx => {
      if (await tx.curriculumCourse.count({ where: { courseId: id, curriculum: { assignments: { some: {} } } } })) throw conflict("This course is part of an assigned curriculum and must remain unchanged. Create a new course and curriculum version for academic changes.");
      return tx.course.update({ where: { id }, data: { code, title, creditUnits: changes.creditUnits, departmentId: changes.departmentId || null, ...(changes.programmeId !== undefined ? { programmeId: changes.programmeId || null } : {}), description: changes.description.trim() || null } });
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw conflict("Another course at your institution already uses that code.");
    throw error;
  }
}

export async function setCourseActive(scope: AcademicScope, id: string, isActive: boolean) {
  return withAcademicPeriod(scope, async tx => {
    if (!isActive && await tx.curriculumCourse.count({ where: { courseId: id, curriculum: { assignments: { some: {} } } } })) throw conflict("This course belongs to an assigned curriculum. Preserve it and use a new curriculum version for future changes.");
    const { count } = await tx.course.updateMany({ where: { id }, data: { isActive } });
    if (count !== 1) throw notFound("Course not found.");
  });
}

async function hasUsage(tx: AcademicTransaction, id: string) {
  const course = await tx.course.findUnique({ where: { id }, include: { _count: { select: COURSE_USAGE_SELECT } } });
  if (!course) throw notFound("Course not found.");
  if (Object.values(course._count).some(count => count > 0)) return true;
  const counts = await Promise.all([
    tx.chatConversation.count({ where: { courseId: id } }),
    tx.aiCallLog.count({ where: { courseId: id } }),
    tx.learningLessonRun.count({ where: { courseId: id } }),
  ]);
  return counts.some(count => count > 0);
}

export async function deleteUnusedCourse(scope: AcademicScope, id: string) {
  return scope.db.$transaction(async tx => {
    // A Course deletion cascades into some tables. Lock its parent row BEFORE checking usage so a concurrent
    // FK-backed assignment/registration cannot appear between the dependency check and the DELETE.
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Course" WHERE "id" = ${id} AND "institutionId" = ${scope.institutionId} FOR UPDATE`;
    if (rows.length !== 1) throw notFound("Course not found.");
    if (await hasUsage(tx, id)) throw conflict("This course has linked academic records and cannot be deleted. Archive it instead.");
    await tx.course.delete({ where: { id } });
  }, { isolationLevel: "ReadCommitted" });
}
