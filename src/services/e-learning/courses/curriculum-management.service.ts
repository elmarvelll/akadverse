import { lockAcademicPeriod } from "../academic-administration/periods.service";
import type { AcademicContext, AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import type { CurriculumCourseType, Prisma } from "@/generated/prisma-elearning";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";
import { assertProgrammeLevel } from "@/services/e-learning/shared/levels";
import { createCourse } from "./course-structure.service";
import { courseTypeInput } from "./curriculum-course-types";

export type CurriculumActor = AcademicScope & Pick<AcademicContext, "userId" | "role">;
export const BLUEPRINT = { programmeId: null, academicSessionId: null, semesterId: null } as const;
export const curriculumPage = (value?: number) => Number.isFinite(value) ? Math.max(1, Math.min(100000, Math.trunc(value || 1))) : 1;
export function assertCurriculumDapu(scope: Pick<CurriculumActor, "role">) {
  if (scope.role !== "dapu") throw forbidden("Only DAPU can manage curricula.");
}
const types = new Set(["COMPULSORY", "CORE", "ELECTIVE", "OPTIONAL"]);
export function allocationType(value: string): CurriculumCourseType {
  const input = courseTypeInput(value);
  if (!types.has(input)) throw badRequest("Choose COMPULSORY, ELECTIVE or OPTIONAL.");
  return (input === "COMPULSORY" ? "CORE" : input) as CurriculumCourseType;
}
export function curriculumMetadata(input: { name: string; description?: string; source?: string }) {
  const name = input.name.trim();
  const description = input.description?.trim() || null;
  const source = input.source?.trim() || null;
  if (!name || name.length > 200) throw badRequest("Enter a curriculum name up to 200 characters.");
  if ((description?.length ?? 0) > 5000 || (source?.length ?? 0) > 500) throw badRequest("Description must be at most 5,000 characters and source at most 500.");
  return { name, description, source };
}

export async function curriculumOptions(scope: AcademicScope) {
  const [programmes, departments, workspace] = await Promise.all([
    scope.db.programme.findMany({ include: { department: { include: { college: true } } }, orderBy: { name: "asc" } }),
    scope.db.department.findMany({ include: { college: true }, orderBy: { name: "asc" } }),
    readWorkspace(scope.institutionId),
  ]);
  // Slot identifiers use configured names in forms. No session needs to exist or be active.
  const semesterNames = workspace.semesterNames.length ? workspace.semesterNames : (await scope.db.semester.findMany({ select: { name: true, sequence: true }, distinct: ["name"], orderBy: { sequence: "asc" } })).map(s => s.name);
  return { programmes, departments, semesterNames };
}

export async function listCurriculumVersions(scope: AcademicScope, query: { search?: string; status?: string; page?: number } = {}) {
  const page = curriculumPage(query.page);
  const where: Prisma.CurriculumWhereInput = {
    ...BLUEPRINT,
    ...(query.search ? { name: { contains: query.search.slice(0, 200), mode: "insensitive" } } : {}),
    ...(query.status === "draft" ? { status: "SAVED" } : query.status === "published" ? { status: "PUBLISHED" } : query.status === "archived" ? { status: "ARCHIVED" } : {}),
  };
  const filtered = !!query.search || ["draft", "published", "archived"].includes(query.status ?? "");
  const [filteredTotal, grouped, versions] = await Promise.all([
    filtered ? scope.db.curriculum.count({ where }) : null,
    scope.db.curriculum.groupBy({ by: ["status"], where: BLUEPRINT, _count: true }),
    scope.db.curriculum.findMany({ where, orderBy: [{ updatedAt: "desc" }, { id: "asc" }], take: 20, skip: (page - 1) * 20 }),
  ]);
  const ids = versions.map(version => version.id);
  // Aggregate inside Postgres instead of transferring every allocation just to count it.
  const allocationCounts = ids.length ? await scope.db.$queryRaw<{ curriculumId: string; allocations: number; uniqueCourses: number; programmes: number }[]>`
    SELECT "curriculumId", COUNT(*)::int AS "allocations",
      COUNT(DISTINCT "courseId")::int AS "uniqueCourses",
      COUNT(DISTINCT "programmeId")::int AS "programmes"
    FROM "CurriculumCourse"
    WHERE "institutionId" = ${scope.institutionId} AND "curriculumId" = ANY(${ids}::text[])
    GROUP BY "curriculumId"
  ` : [];
  const countsByVersion = new Map(allocationCounts.map(row => [row.curriculumId, row]));
  const totalVersions = grouped.reduce((sum, row) => sum + row._count, 0);
  return {
    total: filteredTotal ?? totalVersions, page,
    counts: { total: totalVersions, draft: grouped.find(row => row.status === "SAVED")?._count ?? 0, published: grouped.find(row => row.status === "PUBLISHED")?._count ?? 0, archived: grouped.find(row => row.status === "ARCHIVED")?._count ?? 0 },
    versions: versions.map(version => {
      const counts = countsByVersion.get(version.id);
      return { ...version, allocations: counts?.allocations ?? 0, uniqueCourses: counts?.uniqueCourses ?? 0, programmes: counts?.programmes ?? 0 };
    }),
  };
}

export async function getCurriculumVersion(scope: AcademicScope, id: string) {
  const c = await scope.db.curriculum.findFirst({ where: { id, ...BLUEPRINT } });
  if (!c) throw notFound("Curriculum version not found.");
  const history = await scope.db.curriculum.findMany({ where: { versionGroup: c.versionGroup, ...BLUEPRINT }, orderBy: { version: "desc" }, select: { id: true, name: true, version: true, status: true } });
  return { ...c, history };
}

export type AllocationFilters = { college?: string; department?: string; programme?: string; level?: string; semester?: string; type?: string; active?: string; search?: string; page?: number };
export async function listCurriculumAllocations(scope: AcademicScope, id: string, q: AllocationFilters = {}) {
  await getCurriculumVersion(scope, id);
  const where: Prisma.CurriculumCourseWhereInput = { curriculumId: id,
    ...(q.programme ? { programmeId: q.programme } : {}),
    ...(q.college || q.department ? { programme: { department: { ...(q.department ? { id: q.department } : {}), ...(q.college ? { collegeId: q.college } : {}) } } } : {}),
    ...(q.level ? { level: Number(q.level) || -1 } : {}),
    ...(q.semester ? { semesterSlot: { name: q.semester } } : {}),
    ...(q.type && types.has(courseTypeInput(q.type)) ? { courseType: allocationType(q.type) } : {}),
    ...(q.active === "all" ? {} : { isActive: q.active !== "inactive" }),
    ...(q.search ? { course: { OR: [{ code: { contains: q.search.slice(0, 100), mode: "insensitive" } }, { title: { contains: q.search.slice(0, 100), mode: "insensitive" } }] } } : {}),
  };
  const page = curriculumPage(q.page);
  const [rows, totals] = await Promise.all([
    scope.db.curriculumCourse.findMany({ where, include: { course: { include: { department: true } }, programme: { include: { department: { include: { college: true } } } }, semesterSlot: true }, orderBy: [{ programme: { name: "asc" } }, { level: "asc" }, { semesterSlot: { sequence: "asc" } }, { course: { code: "asc" } }], take: 30, skip: (page - 1) * 30 }),
    scope.db.curriculumCourse.aggregate({ where, _count: true, _sum: { creditUnits: true } }),
  ]);
  return { rows, total: totals._count, creditUnits: totals._sum.creditUnits ?? 0, page };
}

export async function searchCurriculumCourses(scope: AcademicScope, search = "", department = "", page = 1) {
  const where: Prisma.CourseWhereInput = { isActive: true, ...(department ? { departmentId: department } : {}), ...(search ? { OR: [{ code: { contains: search.slice(0, 100), mode: "insensitive" } }, { title: { contains: search.slice(0, 100), mode: "insensitive" } }] } : {}) };
  const [rows, total] = await Promise.all([
    scope.db.course.findMany({ where, select: { id: true, code: true, title: true, creditUnits: true }, orderBy: { code: "asc" }, take: 20, skip: (curriculumPage(page) - 1) * 20 }),
    scope.db.course.count({ where }),
  ]);
  return { rows, total };
}

// Every edit holds the parent row until commit, serialising edits/imports/publication.
export async function lockedDraft(tx: AcademicTransaction, scope: AcademicScope, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "Curriculum" WHERE "id" = ${id} AND "institutionId" = ${scope.institutionId} FOR UPDATE`;
  const c = await tx.curriculum.findFirst({ where: { id, ...BLUEPRINT } });
  if (!c) throw notFound("Curriculum version not found.");
  if (c.status !== "SAVED" || !c.isActive || c.publishedAt) throw conflict("Only active, unpublished drafts can be edited. Duplicate this version to make changes.");
  return c;
}

async function lockCourses(tx: AcademicTransaction, scope: AcademicScope, ids: string[]) {
  if (ids.length) await tx.$queryRaw`SELECT "id" FROM "Course" WHERE "institutionId" = ${scope.institutionId} AND "id" = ANY(${[...new Set(ids)]}::text[]) ORDER BY "id" FOR SHARE`;
}

export async function createCurriculumDraft(scope: CurriculumActor, input: Parameters<typeof curriculumMetadata>[0], requestId: string) {
  assertCurriculumDapu(scope);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(requestId)) throw badRequest("Reload the form before creating a curriculum.");
  const data = curriculumMetadata(input);
  return scope.db.$transaction(async tx => {
    const key = `${scope.institutionId}:curriculum-create:${requestId}`;
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text`;
    const existing = await tx.curriculum.findFirst({ where: { ...BLUEPRINT, versionGroup: requestId, createdByUserId: scope.userId } });
    if (existing) return existing;
    return tx.curriculum.create({ data: { ...data, ...BLUEPRINT, versionGroup: requestId, createdByUserId: scope.userId, status: "SAVED", savedAt: new Date() } });
  });
}

export async function editCurriculumDraft(scope: CurriculumActor, id: string, input: Parameters<typeof curriculumMetadata>[0]) {
  assertCurriculumDapu(scope);
  const data = curriculumMetadata(input);
  return scope.db.$transaction(async tx => { await lockedDraft(tx, scope, id); return tx.curriculum.update({ where: { id }, data }); });
}

export async function duplicateCurriculumVersion(scope: CurriculumActor, id: string) {
  assertCurriculumDapu(scope);
  return scope.db.$transaction(async tx => {
    // Lock the lineage, including duplicates made from different historical versions.
    await tx.$queryRaw`SELECT "id" FROM "Curriculum" WHERE "id" = ${id} AND "institutionId" = ${scope.institutionId} FOR SHARE`;
    const original = await tx.curriculum.findUnique({ where: { id }, include: { courses: { include: { course: { select: { isActive: true } } } }, semester: true } });
    if (!original) throw notFound("Curriculum not found.");
    const key = `${scope.institutionId}:curriculum-version:${original.versionGroup}`;
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text`;
    const latest = await tx.curriculum.aggregate({ where: { versionGroup: original.versionGroup }, _max: { version: true } });
    const c = await tx.curriculum.create({ data: { ...BLUEPRINT, name: original.name, description: original.description, source: original.source, version: (latest._max.version ?? 0) + 1, versionGroup: original.versionGroup, previousVersionId: id, createdByUserId: scope.userId, status: "SAVED", savedAt: new Date() } });
    let fallbackSlot: string | undefined;
    if (original.semester && original.courses.some(row => !row.semesterSlotId)) {
      fallbackSlot = (await tx.semesterSlot.upsert({ where: { institutionId_name: { institutionId: scope.institutionId, name: original.semester.name } }, create: { name: original.semester.name, sequence: original.semester.sequence }, update: {} })).id;
    }
    const data = original.courses.map(row => {
      const slotId = row.semesterSlotId ?? fallbackSlot;
      const programmeId = row.programmeId ?? original.programmeId;
      if (!slotId || !programmeId) throw conflict("This historical allocation has incomplete programme or semester details.");
      return { curriculumId: c.id, courseId: row.courseId, programmeId, semesterSlotId: slotId, level: row.level, creditUnits: row.creditUnits, courseType: row.courseType, source: row.source, ccmasProgrammeCourseId: row.ccmasProgrammeCourseId, isActive: row.isActive && row.course.isActive, createdByUserId: scope.userId };
    });
    for (let i = 0; i < data.length; i += 100) await tx.curriculumCourse.createMany({ data: data.slice(i, i + 100) });
    return c;
  }, { timeout: 30000 });
}

export type AllocationInput = { programmeId: string; level: number; semester: string; courseType: string };
export async function allocationContext(tx: AcademicTransaction, scope: AcademicScope, input: AllocationInput, semesterNames: string[]) {
  const programme = await tx.programme.findUnique({ where: { id: input.programmeId } });
  if (!programme) throw notFound("Programme not found.");
  assertProgrammeLevel(programme, input.level);
  const index = semesterNames.indexOf(input.semester);
  if (index < 0) throw badRequest("Choose one of your institution's configured semesters.");
  const slot = await tx.semesterSlot.upsert({ where: { institutionId_name: { institutionId: scope.institutionId, name: input.semester } }, create: { name: input.semester, sequence: index + 1 }, update: {} });
  return { programmeId: programme.id, semesterSlotId: slot.id, level: input.level, courseType: allocationType(input.courseType) };
}

export async function addCurriculumAllocations(scope: CurriculumActor, id: string, input: AllocationInput, courseIds: string[], newCourse?: Parameters<typeof createCourse>[1]) {
  assertCurriculumDapu(scope);
  if (courseIds.length > 100) throw badRequest("Allocate at most 100 courses at once.");
  const { semesterNames } = await curriculumOptions(scope);
  try {
    return await scope.db.$transaction(async tx => {
      await lockedDraft(tx, scope, id);
      const context = await allocationContext(tx, scope, input, semesterNames);
      const ids = [...new Set(courseIds)];
      if (newCourse) {
        const result = await createCourse({ institutionId: scope.institutionId, db: tx }, newCourse);
        if (!result.created) throw conflict("This course code already exists. Select the existing course instead.");
        ids.push(result.course.id);
      }
      await lockCourses(tx, scope, ids);
      const courses = await tx.course.findMany({ where: { id: { in: ids }, isActive: true } });
      if (!ids.length || courses.length !== ids.length) throw badRequest("Select active courses from your institution.");
      const existing = await tx.curriculumCourse.findFirst({ where: { curriculumId: id, courseId: { in: ids }, programmeId: context.programmeId, level: context.level, semesterSlotId: context.semesterSlotId } });
      if (existing) throw conflict(`${courses.find(c => c.id === existing.courseId)?.code ?? "This course"} is already allocated to this programme, level and semester. Edit its existing allocation.`);
      await tx.curriculumCourse.createMany({ data: courses.map(course => ({ curriculumId: id, courseId: course.id, creditUnits: course.creditUnits, ...context, createdByUserId: scope.userId })) });
      await tx.curriculum.update({ where: { id }, data: { updatedAt: new Date() } });
      return courses.length;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("This course allocation already exists. Refresh the curriculum.");
    throw e;
  }
}

export async function changeCurriculumAllocation(scope: CurriculumActor, id: string, allocationId: string, operation: "remove" | "activate" | "deactivate" | "edit", input?: AllocationInput) {
  assertCurriculumDapu(scope);
  const options = input ? await curriculumOptions(scope) : null;
  try { return await scope.db.$transaction(async tx => {
    await lockedDraft(tx, scope, id);
    const row = await tx.curriculumCourse.findFirst({ where: { id: allocationId, curriculumId: id }, include: { offerings: { select: { id: true } }, course: { select: { isActive: true } } } });
    if (!row) throw notFound("Course allocation not found.");
    if (row.offerings.length) throw conflict("This allocation has an academic offering and must be preserved. Create a new version.");
    if (operation === "remove") await tx.curriculumCourse.delete({ where: { id: row.id } });
    else {
      if (operation === "activate" || (operation === "edit" && row.isActive)) {
        await lockCourses(tx, scope, [row.courseId]);
        if (!(await tx.course.findFirst({ where: { id: row.courseId, isActive: true }, select: { id: true } }))) throw conflict("Restore the archived course in Course Management first.");
      }
      const data = operation === "edit" && input && options ? await allocationContext(tx, scope, input, options.semesterNames) : { isActive: operation === "activate" };
      await tx.curriculumCourse.update({ where: { id: row.id }, data });
    }
    await tx.curriculum.update({ where: { id }, data: { updatedAt: new Date() } });
  }); } catch (e) { if ((e as { code?: string }).code === "P2002") throw conflict("That allocation already exists."); throw e; }
}

export async function publishCurriculumVersion(scope: CurriculumActor, id: string) {
  assertCurriculumDapu(scope);
  return scope.db.$transaction(async tx => {
    await lockedDraft(tx, scope, id);
    const active = await tx.curriculumCourse.findMany({ where: { curriculumId: id, isActive: true }, include: { course: true, programme: true, semesterSlot: true } });
    if (!active.length) throw badRequest("Add at least one active course allocation before publishing.");
    const { semesterNames } = await curriculumOptions(scope);
    const courseIds = [...new Set(active.map(row => row.courseId))];
    await lockCourses(tx, scope, courseIds);
    const available = new Set((await tx.course.findMany({ where: { id: { in: courseIds }, isActive: true }, select: { id: true } })).map(c => c.id));
    for (const row of active) {
      if (!available.has(row.courseId)) throw conflict(`${row.course.code} is archived. Restore it or deactivate its draft allocation.`);
      if (!row.programme || !row.semesterSlot || !semesterNames.includes(row.semesterSlot.name)) throw badRequest("Every active allocation needs a configured programme and semester.");
      assertProgrammeLevel(row.programme, row.level);
    }
    // Intentionally no offerings, sessions, cohorts or student registrations are touched.
    return tx.curriculum.update({ where: { id }, data: { status: "PUBLISHED", publishedAt: new Date(), isActive: true } });
  }, { timeout: 30000 });
}

export async function archiveCurriculumVersion(scope: CurriculumActor, id: string, restore = false) {
  assertCurriculumDapu(scope);
  return scope.db.$transaction(async tx => {
    await lockAcademicPeriod(tx, scope.institutionId);
    await tx.$queryRaw`SELECT "id" FROM "Curriculum" WHERE "id" = ${id} AND "institutionId" = ${scope.institutionId} FOR UPDATE`;
    const c = await tx.curriculum.findFirst({ where: { id, ...BLUEPRINT } });
    if (!c) throw notFound("Curriculum not found.");
    if (await tx.curriculumAssignment.count({ where: { curriculumId: id } })) throw conflict("This curriculum is assigned to an academic session and must remain available. Create a new version for future changes.");
    return tx.curriculum.update({ where: { id }, data: { isActive: restore, status: restore ? (c.publishedAt ? "PUBLISHED" : "SAVED") : "ARCHIVED" } });
  });
}
