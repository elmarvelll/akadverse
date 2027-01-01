// What the school calls its semesters, in order (roles plan, phase 4 checklist), e.g. "Alpha" and "Omega", or
// "First semester" and "Second semester". New sessions take their semester names from here.
import { badRequest } from "@/lib/service-error";
import { readWorkspace, saveSemesterNames, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { auditAcademicChange } from "./shared";

export const MAX_SEMESTERS = 4;

export function readSemesterNames(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  const names = list.map((item) => (typeof item === "string" ? item.trim().replace(/\s+/g, " ") : ""));
  if (names.length < 1 || names.length > MAX_SEMESTERS) throw badRequest(`Enter 1 to ${MAX_SEMESTERS} semester names, in order, for example First semester and Second semester.`);
  names.forEach((name, index) => {
    if (name.length < 2 || name.length > 40) throw badRequest(`Semester ${index + 1}: enter a name of 2 to 40 characters, for example ${["First", "Second", "Third", "Fourth"][index] ?? "First"} semester.`);
  });
  if (new Set(names.map((name) => name.toLowerCase())).size !== names.length) throw badRequest("Each semester needs a different name.");
  return names;
}

export async function setSemesterNames(admin: SchoolAdmin, input: Record<string, unknown>) {
  const names = readSemesterNames(input.names);
  const before = (await readWorkspace(admin.institutionId)).semesterNames;
  await saveSemesterNames(admin.institutionId, names);
  await auditAcademicChange(admin, { action: "SEMESTER_NAMES_SAVED", targetType: "Institution", targetId: admin.institutionId, before, after: names });
  return names;
}
