// Uploading colleges, departments and programmes as CSV (roles plan, phase 4). Rules from the plan: preview before
// saving, errors with row numbers, save all or nothing, uploading again updates by code, never duplicates, never
// deletes. Preview and save run the same checks; save runs them again inside its transaction.
import { badRequest, conflict } from "@/lib/service-error";
import { ensureWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { readStructureCsv, type CsvError, type CsvRow } from "./csv";

type Change = "new" | "updated" | "unchanged";
export interface ImportPlan {
  errors: CsvError[];
  colleges: { code: string; name: string; change: Change }[];
  departments: { code: string; name: string; collegeCode: string; change: Change }[];
  programmes: { code: string; name: string; departmentCode: string; change: Change; line: number }[];
  totals: { new: number; updated: number; unchanged: number };
}

type Reader = Pick<AcademicTransaction, "college" | "department" | "programme">;

async function plan(db: Reader, rows: CsvRow[], errors: CsvError[]): Promise<ImportPlan> {
  const [colleges, departments, programmes] = await Promise.all([
    db.college.findMany({ select: { id: true, code: true, name: true } }),
    db.department.findMany({ select: { id: true, code: true, name: true, collegeId: true } }),
    db.programme.findMany({ select: { id: true, code: true, name: true, departmentId: true } }),
  ]);
  const collegeByCode = new Map(colleges.map((item) => [item.code, item]));
  const collegeCodeById = new Map(colleges.map((item) => [item.id, item.code]));
  const departmentByCode = new Map(departments.map((item) => [item.code, item]));
  const departmentCodeById = new Map(departments.map((item) => [item.id, item.code]));
  const programmeByCode = new Map(programmes.map((item) => [item.code, item]));
  const problems = [...errors];

  const result: ImportPlan = { errors: problems, colleges: [], departments: [], programmes: [], totals: { new: 0, updated: 0, unchanged: 0 } };
  const seenCollege = new Set<string>();
  const seenDepartment = new Set<string>();
  for (const row of rows) {
    if (!seenCollege.has(row.collegeCode)) {
      seenCollege.add(row.collegeCode);
      const existing = collegeByCode.get(row.collegeCode);
      // Names are unique per school too: a new code can't take another college's name.
      const clash = colleges.find((item) => item.name.toLowerCase() === row.college.toLowerCase() && item.code !== row.collegeCode);
      if (clash) problems.push({ line: row.line, message: `College "${row.college}" already exists with code ${clash.code}. Use that code.` });
      result.colleges.push({ code: row.collegeCode, name: row.college, change: !existing ? "new" : existing.name === row.college ? "unchanged" : "updated" });
    }
    if (!seenDepartment.has(row.departmentCode)) {
      seenDepartment.add(row.departmentCode);
      const existing = departmentByCode.get(row.departmentCode);
      const sameCollege = existing && collegeCodeById.get(existing.collegeId) === row.collegeCode;
      const clash = departments.find((item) => item.code !== row.departmentCode && collegeCodeById.get(item.collegeId) === row.collegeCode && item.name.toLowerCase() === row.department.toLowerCase());
      if (clash) problems.push({ line: row.line, message: `Department "${row.department}" already exists in ${row.collegeCode} with code ${clash.code}. Use that code.` });
      result.departments.push({ code: row.departmentCode, name: row.department, collegeCode: row.collegeCode, change: !existing ? "new" : existing.name === row.department && sameCollege ? "unchanged" : "updated" });
    }
    const existing = programmeByCode.get(row.programmeCode);
    const sameDepartment = existing && departmentCodeById.get(existing.departmentId) === row.departmentCode;
    const clash = programmes.find((item) => item.code !== row.programmeCode && departmentCodeById.get(item.departmentId) === row.departmentCode && item.name.toLowerCase() === row.programme.toLowerCase());
    if (clash) problems.push({ line: row.line, message: `Programme "${row.programme}" already exists in ${row.departmentCode} with code ${clash.code}. Use that code.` });
    result.programmes.push({ code: row.programmeCode, name: row.programme, departmentCode: row.departmentCode, line: row.line, change: !existing ? "new" : existing.name === row.programme && sameDepartment ? "unchanged" : "updated" });
  }
  for (const item of [...result.colleges, ...result.departments, ...result.programmes]) result.totals[item.change]++;
  problems.sort((a, b) => a.line - b.line);
  return result;
}

function readText(input: Record<string, unknown>) {
  if (typeof input.csv !== "string" || !input.csv.trim()) throw badRequest("Choose a CSV file to upload. Download the template to start from.");
  return input.csv;
}

/** What saving would do, with every error and its row number. Changes nothing. */
export async function previewStructureCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = readStructureCsv(readText(input));
  return plan(admin.db, rows, errors);
}

/** Saves the whole file or nothing. Refused while any row has an error. */
export async function saveStructureCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = readStructureCsv(readText(input));
  if (errors.length) throw badRequest(`The file has ${errors.length} error${errors.length === 1 ? "" : "s"}. Fix them and preview again.`);
  let result: ImportPlan;
  await ensureWorkspace(admin.institutionId);
  try {
    result = await admin.db.$transaction(async (tx) => {
      const checked = await plan(tx, rows, []);
      if (checked.errors.length) throw badRequest(`The file has ${checked.errors.length} error${checked.errors.length === 1 ? "" : "s"}. Fix them and preview again.`);
      const collegeIds = new Map<string, string>();
      for (const item of checked.colleges) {
        const saved = await tx.college.upsert({ where: { institutionId_code: { institutionId: admin.institutionId, code: item.code } }, create: { code: item.code, name: item.name }, update: { name: item.name }, select: { id: true } });
        collegeIds.set(item.code, saved.id);
      }
      const departmentIds = new Map<string, string>();
      for (const item of checked.departments) {
        const collegeId = collegeIds.get(item.collegeCode)!;
        const saved = await tx.department.upsert({ where: { institutionId_code: { institutionId: admin.institutionId, code: item.code } }, create: { code: item.code, name: item.name, collegeId }, update: { name: item.name, collegeId }, select: { id: true } });
        departmentIds.set(item.code, saved.id);
      }
      for (const item of checked.programmes) {
        const departmentId = departmentIds.get(item.departmentCode)!;
        await tx.programme.upsert({ where: { institutionId_code: { institutionId: admin.institutionId, code: item.code } }, create: { code: item.code, name: item.name, departmentId }, update: { name: item.name, departmentId } });
      }
      return checked;
    }, { timeout: 60_000 });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("Two rows give the same name to different codes, or a name is already used at your university. Preview again to see where.");
    throw error;
  }
  await auditAcademicChange(admin, { action: "STRUCTURE_CSV_IMPORTED", targetType: "Institution", targetId: admin.institutionId, after: { rows: rows.length, ...result.totals } });
  invalidateInstitutionSignupCache(admin.institutionId);
  return result;
}
