import type { AcademicContext, AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict, forbidden, ServiceError } from "@/lib/service-error";
import { createCourseBatch, newCourseValues, type NewCourse } from "./course-structure.service";
import { readCourseImport, type CourseImportRow } from "./course-import-file";
import type { ImportFile } from "./tabular-import-file";

type Actor = AcademicScope & Pick<AcademicContext, "userId" | "role">;
type ImportDb = Pick<AcademicTransaction, "course" | "department" | "programme">;
export type CourseImportPreview = { rows: (CourseImportRow & { existingCourse: boolean })[]; errors: { line: number; message: string }[]; newCourses: number; existingCourses: number };
function requireDapu(scope: Actor) { if (scope.role !== "dapu") throw forbidden("Only DAPU can import institution courses."); }
const courseKey = (value: string) => value.trim().replace(/\s+/g, " ").toUpperCase();

async function validateCourses(db: ImportDb, rows: CourseImportRow[]) {
  const codes = [...new Set(rows.map(row => row.code))];
  const [departments, programmes, existing] = await Promise.all([
    db.department.findMany({ select: { id: true, code: true, name: true } }),
    db.programme.findMany({ select: { id: true, code: true, departmentId: true } }),
    db.course.findMany({ where: { code: { in: codes, mode: "insensitive" } } }),
  ]);
  const seen = new Map<string, number>();
  const byCode = new Map<string, typeof existing>();
  for (const course of existing) { const key = courseKey(course.code); byCode.set(key, [...(byCode.get(key) ?? []), course]); }
  const errors: CourseImportPreview["errors"] = [];
  const missing: NewCourse[] = [];
  for (const row of rows) {
    const problem = (message: string) => errors.push({ line: row.line, message });
    if (seen.has(row.code)) problem(`${row.code} is duplicated in this file (first found on row ${seen.get(row.code)}). Keep one row per course code.`);
    else seen.set(row.code, row.line);
    const matches = row.department ? departments.filter(department => department.code.toUpperCase() === row.department) : [];
    if (row.department && matches.length !== 1) problem(`Owning department '${row.department}' is unknown or ambiguous. Use a unique department code from your institution, or leave it blank for a shared course.`);
    const programmeMatches = row.programme ? programmes.filter(programme => programme.code.toUpperCase() === row.programme) : [];
    if (row.programme && programmeMatches.length !== 1) problem(`Owning programme '${row.programme}' is unknown or ambiguous. Use a unique programme code from your institution, or leave it blank for a course shared across programmes.`);
    if (matches.length === 1 && programmeMatches.length === 1 && programmeMatches[0].departmentId !== matches[0].id) problem("The owning programme must belong to the selected department.");
    const values = { code: row.code, title: row.title, creditUnits: row.creditUnits, departmentId: matches[0]?.id ?? null, programmeId: programmeMatches[0]?.id ?? null, description: row.description };
    try { newCourseValues(values); } catch (error) { problem((error as Error).message); }
    const courses = byCode.get(row.code) ?? [];
    if (courses.length > 1) { problem(`${row.code} matches more than one existing catalogue code. Resolve the conflicting codes in Course Management first.`); continue; }
    const course = courses[0];
    if (!course) { missing.push(values); continue; }
    if (!course.isActive) problem(`${course.code} is archived. Restore it in Course Management before importing it.`);
    if (course.title !== row.title || course.creditUnits !== row.creditUnits || course.departmentId !== values.departmentId) {
      problem(`${course.code} conflicts with Course Management: use title '${course.title}', ${course.creditUnits} units and department '${departments.find(d => d.id === course.departmentId)?.code ?? ""}', or edit the existing course first.`);
    }
    if (row.description && row.description !== (course.description ?? "")) problem(`${course.code} has a different description in Course Management. Edit the existing course first; imports do not overwrite it.`);
    if (course.programmeId !== values.programmeId) problem(`${course.code} has a different owning programme in Course Management. Use '${programmes.find(p => p.id === course.programmeId)?.code ?? ""}', or edit the existing course first.`);
  }
  const preview: CourseImportPreview = {
    rows: rows.map(row => ({ ...row, existingCourse: byCode.has(row.code) })), errors,
    newCourses: codes.filter(code => !byCode.has(code)).length,
    existingCourses: codes.filter(code => byCode.has(code)).length,
  };
  return { preview, missing };
}

export async function previewCourseImport(scope: Actor, file: ImportFile) {
  requireDapu(scope);
  return (await validateCourses(scope.db, await readCourseImport(file))).preview;
}

export async function confirmCourseImport(scope: Actor, file: ImportFile, confirmed: boolean) {
  requireDapu(scope);
  if (!confirmed) throw badRequest("Preview the file and explicitly confirm the import.");
  const rows = await readCourseImport(file);
  try {
    return await scope.db.$transaction(async tx => {
      // Shared with curriculum imports so both flows reuse catalogue identities consistently.
      const key = `${scope.institutionId}:curriculum-import`;
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text`;
      const codes = [...new Set(rows.map(row => row.code))];
      await tx.$queryRaw`SELECT "id" FROM "Course" WHERE "institutionId" = ${scope.institutionId} AND UPPER("code") = ANY(${codes}::text[]) ORDER BY "id" FOR SHARE`;
      const { preview, missing } = await validateCourses(tx, rows);
      if (preview.errors.length) throw badRequest(preview.errors.slice(0, 5).map(error => `Row ${error.line}: ${error.message}`).join("\n"));
      if (missing.length) await createCourseBatch({ institutionId: scope.institutionId, db: tx }, missing);
      return { created: preview.newCourses, existing: preview.existingCourses };
    }, { timeout: 60000 });
  } catch (error) {
    if ((error as { code?: string }).code === "P2028") throw new ServiceError(503, "The import timed out or its database connection closed. Preview the file again before confirming.");
    if ((error as { code?: string }).code === "P2002") throw conflict("A course was created concurrently. Preview the file again before confirming.");
    throw error;
  }
}
