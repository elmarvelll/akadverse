// src/services/e-learning/courses/course-structure.service.ts
//
// DAPU — Course Structure (AGENTS.md §26).
//
// Simplification, documented rather than silently assumed: the spec
// describes a three-stage workflow (Receive Structure / Review Structure /
// Send to HOD) but doesn't specify what artifact is actually "received" or
// what distinguishes a course being "reviewed" from being "sent" — no
// separate staging model exists to receive from, and Course itself is
// already the concrete artifact HODs need (to assign lecturers against,
// AGENTS.md §22). Modeling a separate CourseStructure staging entity here
// would be guessing at a workflow AGENTS.md §39 explicitly warns against
// guessing at. So this module is the practical version: DAPU manages the
// Course catalog directly (Faculty -> Department -> Program -> Level ->
// Semester -> Courses, per §26's own hierarchy) and it's immediately
// usable by HOD — there's no separate "not yet sent" state a course sits
// in. If a real staged review process is specified later, this is the
// module to extend with it.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest } from "@/lib/service-error";

export async function listAcademicFaculties(scope: AcademicScope) {
  return scope.db.college.findMany({ include: { departments: true }, orderBy: { name: "asc" } });
}

// Add Course: creates ONLY the reusable Course record (spec: it must not create or touch
// any curriculum). A course is used later from Course Structure (Select Elective Course).
export async function listCourses(scope: AcademicScope) {
  return scope.db.course.findMany({
    include: { department: { select: { name: true } }, _count: { select: { curriculumCourses: true } } },
    orderBy: { code: "asc" },
  });
}

export type NewCourse = {
  code: string;
  title: string;
  creditUnits: number;
  // Optional: shared courses belong to no single department.
  departmentId?: string | null;
  programmeId?: string | null;
  description?: string | null;
};
type CourseWriter = Pick<AcademicScope, "institutionId"> & { db: Pick<AcademicScope["db"], "course" | "department" | "programme"> };
export function newCourseValues(params: NewCourse) {
  const code = params.code.trim().replace(/\s+/g, " ").toUpperCase();
  const title = params.title.trim();
  if (!code || code.length > 40 || !title || title.length > 300) throw badRequest("Enter a course code (up to 40 characters) and title (up to 300 characters).");
  if (!Number.isInteger(params.creditUnits) || params.creditUnits < 0 || params.creditUnits > 30) {
    throw badRequest("Credit units must be a whole number from 0 to 30.");
  }
  if ((params.description?.length ?? 0) > 5000) throw badRequest("Course description must be at most 5,000 characters.");
  return { code, title, creditUnits: params.creditUnits, departmentId: params.departmentId || null, programmeId: params.programmeId || null, description: params.description?.trim() || null };
}

export async function validateCourseOwnership(scope: CourseWriter, values: Pick<NewCourse, "departmentId" | "programmeId">) {
  if (values.departmentId && !(await scope.db.department.findUnique({ where: { id: values.departmentId } }))) throw badRequest("That department doesn't exist at your institution.");
  if (values.programmeId) {
    const programme = await scope.db.programme.findUnique({ where: { id: values.programmeId }, select: { departmentId: true } });
    if (!programme) throw badRequest("That programme doesn't exist at your institution.");
    if (values.departmentId && programme.departmentId !== values.departmentId) throw badRequest("The owning programme must belong to the selected department.");
  }
}

export async function createCourse(scope: CourseWriter, params: NewCourse) {
  const values = newCourseValues(params);
  await validateCourseOwnership(scope, values);

  // Reuse: never a second Course with the same code.
  // Codes are unique within a school; another school may use the same one.
  const existing = await scope.db.course.findUnique({ where: { institutionId_code: { institutionId: scope.institutionId, code: values.code } } });
  if (existing) return { course: existing, created: false as const };

  // The institution catalogue owns Course identity. A shared reference code may also exist;
  // provenance is recorded on the allocation, not by forbidding that code here.
  const course = await scope.db.course.create({
    data: values,
  });
  return { course, created: true as const };
}

// Imports share the same course validation and institution catalogue as the single-course form.
// The caller owns the encompassing transaction and validates conflicting existing definitions.
export async function createCourseBatch(scope: CourseWriter, input: NewCourse[]) {
  const values = [...new Map(input.map(row => { const value = newCourseValues(row); return [value.code, value] as const; })).values()];
  const departmentIds = [...new Set(values.map(row => row.departmentId).filter((id): id is string => !!id))];
  if ((await scope.db.department.count({ where: { id: { in: departmentIds } } })) !== departmentIds.length) throw badRequest("An owning department does not exist at your institution.");
  const programmeIds = [...new Set(values.map(row => row.programmeId).filter((id): id is string => !!id))];
  const programmes = await scope.db.programme.findMany({ where: { id: { in: programmeIds } }, select: { id: true, departmentId: true } });
  if (programmes.length !== programmeIds.length) throw badRequest("An owning programme does not exist at your institution.");
  if (values.some(row => row.programmeId && row.departmentId && programmes.find(programme => programme.id === row.programmeId)?.departmentId !== row.departmentId)) throw badRequest("The owning programme must belong to the selected department.");
  const existing = await scope.db.course.findMany({ where: { code: { in: values.map(row => row.code) } } });
  const codes = new Set(existing.map(row => row.code));
  const missing = values.filter(row => !codes.has(row.code));
  for (let i = 0; i < missing.length; i += 100) await scope.db.course.createMany({ data: missing.slice(i, i + 100) });
  return scope.db.course.findMany({ where: { code: { in: values.map(row => row.code) } } });
}
