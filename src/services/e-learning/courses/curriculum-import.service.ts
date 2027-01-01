import { badRequest, conflict, ServiceError } from "@/lib/service-error";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { assertProgrammeLevel } from "@/services/e-learning/shared/levels";
import { createCourseBatch, newCourseValues } from "./course-structure.service";
import { allocationType, assertCurriculumDapu, curriculumOptions, getCurriculumVersion, lockedDraft, type CurriculumActor } from "./curriculum-management.service";
import { readCurriculumImport, type ImportRow } from "./curriculum-import-file";

type ImportDb = Pick<AcademicTransaction, "course" | "curriculumCourse" | "programme" | "department" | "semesterSlot">;
const programmeReference = (value: string) => value.trim().replace(/\s+/g, " ").toUpperCase();
export type ImportPreview = { rows: (ImportRow & { existingCourse: boolean })[]; errors: { line: number; message: string }[]; newCourses: number; existingCourses: number };

async function validateImport(db: ImportDb, id: string, rows: ImportRow[], semesterNames: string[]) {
  const [departments, programmes, courses, allocations] = await Promise.all([
    db.department.findMany(), db.programme.findMany(),
    db.course.findMany({ where: { code: { in: [...new Set(rows.map(r => r.code))] } } }),
    db.curriculumCourse.findMany({ where: { curriculumId: id }, include: { semesterSlot: { select: { name: true } } } }),
  ]);
  const errors: ImportPreview["errors"] = [];
  const byCode = new Map(courses.map(c => [c.code, c]));
  const programmeReferences = new Map<string, typeof programmes>();
  for (const programme of programmes) {
    // Names are preferred in new files; legacy codes remain valid. Collisions
    // are refused rather than guessing which programme the institution means.
    for (const reference of new Set([programmeReference(programme.name), programmeReference(programme.code)])) programmeReferences.set(reference, [...(programmeReferences.get(reference) ?? []), programme]);
  }
  const previewRows: ImportPreview["rows"] = [];
  const seen = new Set(allocations.map(a => `${a.courseId}|${a.programmeId}|${a.level}|${a.semesterSlot?.name}`));
  const definitions = new Map<string, string>();
  const prepared: (ImportRow & { programmeId: string; departmentId: string | null })[] = [];
  for (const row of rows) {
    const problem = (message: string) => errors.push({ line: row.line, message });
    const matchingDepartments = departments.filter(d => d.code.toUpperCase() === row.department);
    const department = row.department ? matchingDepartments[0] : null;
    const matchingProgrammes = programmeReferences.get(programmeReference(row.programme)) ?? [];
    const programme = matchingProgrammes.length === 1 ? matchingProgrammes[0] : undefined;
    const existing = byCode.get(row.code);
    previewRows.push({ ...row, programme: programme?.name ?? row.programme, existingCourse: !!existing });
    try { newCourseValues({ code: row.code, title: row.title, creditUnits: row.creditUnits, departmentId: department?.id }); } catch (e) { problem((e as Error).message); }
    if (row.department && matchingDepartments.length !== 1) problem(`Owning department code '${row.department}' is unknown or ambiguous. Use a unique institution department code; leave blank for a shared course.`);
    if (matchingProgrammes.length > 1) problem(`Programme name '${row.programme}' is ambiguous at your institution. Use distinct programme names or allocate the courses manually.`);
    else if (!programme) problem(`Programme '${row.programme}' does not exist at your institution. Use its full programme name from the reference list.`);
    else { try { assertProgrammeLevel(programme, row.level); } catch (e) { problem((e as Error).message); } }
    if (!semesterNames.includes(row.semester)) problem(`Semester '${row.semester}' is not configured. Choose ${semesterNames.join(" / ") || "semester names configured by your institution admin"}.`);
    try { allocationType(row.courseType); } catch (e) { problem((e as Error).message); }
    if (existing && !existing.isActive) problem(`${row.code} is archived. Restore it in Course Management first.`);
    if (existing && (existing.title !== row.title || existing.creditUnits !== row.creditUnits || existing.departmentId !== (department?.id ?? null))) problem(`${row.code} conflicts with Course Management: use title '${existing.title}', ${existing.creditUnits} units and department '${departments.find(d => d.id === existing.departmentId)?.code ?? ""}', or edit the course there first.`);
    const definition = JSON.stringify([row.title, row.creditUnits, department?.id ?? null]);
    if (definitions.has(row.code) && definitions.get(row.code) !== definition) problem(`${row.code} has conflicting titles, units or departments within this file.`);
    definitions.set(row.code, definition);
    const key = `${existing?.id ?? row.code}|${programme?.id ?? row.programme}|${row.level}|${row.semester}`;
    if (seen.has(key)) problem(`${row.code} is already allocated to that programme, level and semester, either in this file or in the curriculum.`);
    seen.add(key);
    if (programme) prepared.push({ ...row, programmeId: programme.id, departmentId: department?.id ?? null });
  }
  const codes = [...new Set(rows.map(r => r.code))];
  return { prepared, preview: { rows: previewRows, errors, newCourses: codes.filter(c => !byCode.has(c)).length, existingCourses: codes.filter(c => byCode.has(c)).length } satisfies ImportPreview };
}

export async function previewCurriculumImport(scope: CurriculumActor, id: string, file: Parameters<typeof readCurriculumImport>[0]) {
  assertCurriculumDapu(scope);
  const [c, rows, options] = await Promise.all([getCurriculumVersion(scope, id), readCurriculumImport(file), curriculumOptions(scope)]);
  if (c.status !== "SAVED" || !c.isActive || c.publishedAt) throw conflict("Import into an active draft. Duplicate a published version first.");
  // Read-only: even semester slots and new courses are not created during preview.
  return (await validateImport(scope.db, id, rows, options.semesterNames)).preview;
}

export async function confirmCurriculumImport(scope: CurriculumActor, id: string, file: Parameters<typeof readCurriculumImport>[0], confirmed: boolean) {
  assertCurriculumDapu(scope);
  if (!confirmed) throw badRequest("Preview the file and explicitly confirm the import.");
  const rows = await readCurriculumImport(file);
  const { semesterNames } = await curriculumOptions(scope);
  try { return await scope.db.$transaction(async tx => {
    await lockedDraft(tx, scope, id);
    // Serialize this institution's imports so two drafts can safely reuse the same new Course.
    // Lock existing courses in ID order against concurrent catalogue archive/edit/delete operations.
    const key = `${scope.institutionId}:curriculum-import`;
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text`;
    const codes = [...new Set(rows.map(r => r.code))];
    await tx.$queryRaw`SELECT "id" FROM "Course" WHERE "institutionId" = ${scope.institutionId} AND "code" = ANY(${codes}::text[]) ORDER BY "id" FOR SHARE`;
    const { preview, prepared } = await validateImport(tx, id, rows, semesterNames);
    if (preview.errors.length) throw badRequest(preview.errors.slice(0, 5).map(e => `Row ${e.line}: ${e.message}`).join("\n"));
    // The allocated programme is placement context, not catalogue ownership.
    const courses = await createCourseBatch({ institutionId: scope.institutionId, db: tx }, prepared.map(row => ({ code: row.code, title: row.title, creditUnits: row.creditUnits, departmentId: row.departmentId })));
    const courseIds = new Map(courses.map(c => [c.code, c.id]));
    const slots = new Map<string, string>();
    for (const name of new Set(prepared.map(row => row.semester))) {
      const slot = await tx.semesterSlot.upsert({ where: { institutionId_name: { institutionId: scope.institutionId, name } }, create: { name, sequence: semesterNames.indexOf(name) + 1 }, update: {} });
      slots.set(name, slot.id);
    }
    const data = prepared.map(row => ({ curriculumId: id, courseId: courseIds.get(row.code)!, programmeId: row.programmeId, level: row.level, semesterSlotId: slots.get(row.semester)!, courseType: allocationType(row.courseType), creditUnits: row.creditUnits, createdByUserId: scope.userId }));
    for (let i = 0; i < data.length; i += 100) await tx.curriculumCourse.createMany({ data: data.slice(i, i + 100) });
    await tx.curriculum.update({ where: { id }, data: { updatedAt: new Date() } });
    return { allocations: prepared.length, newCourses: preview.newCourses };
  }, { timeout: 60000 }); } catch (e) {
    if ((e as { code?: string }).code === "P2028") throw new ServiceError(503, "The import timed out or its database connection closed. Preview the file again before confirming.");
    if ((e as { code?: string }).code === "P2002") throw conflict("A course or allocation was created concurrently. Preview again before importing.");
    throw e;
  }
}

export async function importReferenceCodes(scope: AcademicScope) {
  const options = await curriculumOptions(scope);
  return { departments: options.departments.map(d => ({ code: d.code, name: d.name })), programmes: options.programmes.map(p => ({ code: p.code, name: p.name, durationYears: p.durationYears })), semesters: options.semesterNames };
}
