// The university's staff list, uploaded as CSV. Same rules as the student list: preview before saving, errors with row
// numbers, save all or nothing, uploading again updates by staff ID and never duplicates or deletes. Lecturers who
// already signed up get the corrected details on their account too. Nobody is approved by being on the list.
import { prisma } from "@/lib/database/prisma";
import { conflict } from "@/lib/service-error";
import { ensureWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { namesMatch } from "@/services/e-learning/shared/list-matching";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import type { CsvError } from "./csv";
import { membersOf } from "./directory.service";
import { csvText, describe, fixFirst, renameAccounts, type Change } from "./list-import";
import { readStaffCsv, staffCsvTemplate, type StaffRow } from "./staff-csv";

type Reader = Pick<AcademicTransaction, "department" | "staffRecord" | "facultyProfile" | "hodProfile">;
interface Details { firstName: string; lastName: string; otherNames: string | null; staffId: string; departmentId: string }
interface Step { id: string | null; userId: string | null; data: Details; department: string; change: Change; line: number }

async function plan(db: Reader, rows: StaffRow[]) {
  const [departments, existing] = await Promise.all([
    db.department.findMany({ select: { id: true, code: true, name: true } }),
    db.staffRecord.findMany({ where: { staffId: { in: rows.map((row) => row.staffId) } } }),
  ]);
  const byCode = new Map(departments.map((item) => [item.code.toUpperCase(), item]));
  const byName = Map.groupBy(departments, (item) => item.name.toLowerCase());
  const byStaffId = new Map(existing.map((item) => [item.staffId, item]));
  const mine = { where: { userId: { in: existing.flatMap((item) => item.userId ?? []) } } };
  const [hods, lecturers] = await Promise.all([
    db.hodProfile.findMany({ ...mine, select: { userId: true, departmentId: true } }),
    db.facultyProfile.findMany({ ...mine, select: { userId: true, departmentId: true, isLevelAdviser: true } }),
  ]);
  // Being HOD or level adviser belongs to one department, so that role has to end before the person moves.
  const holds = new Map<string, { departmentId: string; role: string }>([...lecturers.filter((row) => row.isLevelAdviser).map((row) => [row.userId, { ...row, role: "a level adviser" }] as const), ...hods.map((row) => [row.userId, { ...row, role: "the HOD" }] as const)]);

  const errors: CsvError[] = [];
  const steps: Step[] = [];
  for (const row of rows) {
    const named = byName.get(row.department.toLowerCase()) ?? [];
    const department = byCode.get(row.department.toUpperCase()) ?? (named.length === 1 ? named[0] : undefined);
    if (!department) { errors.push({ line: row.line, message: named.length > 1 ? `More than one department is called "${row.department}". Use its code.` : `There is no department "${row.department}". Use a code or name from Colleges & departments, or add it there first.` }); continue; }
    const current = byStaffId.get(row.staffId);
    const role = current?.userId ? holds.get(current.userId) : undefined;
    if (role && role.departmentId !== department.id) { errors.push({ line: row.line, message: `${row.firstName} ${row.lastName} is ${role.role} of another department. End that role first, then move them to ${department.name}.` }); continue; }
    const data: Details = { firstName: row.firstName, lastName: row.lastName, otherNames: row.otherNames, staffId: row.staffId, departmentId: department.id };
    const same = current && (Object.keys(data) as (keyof Details)[]).every((key) => current[key] === data[key]);
    steps.push({ id: current?.id ?? null, userId: current?.userId ?? null, data, department: department.name, line: row.line, change: !current ? "new" : same ? "unchanged" : "updated" });
  }
  return { errors, steps };
}
const cells = ({ data, department }: Step) => [`${data.firstName} ${data.lastName}`, data.staffId, department];

/** The template, with one of the school's own department codes in the example rows. */
export async function staffTemplate(admin: SchoolAdmin) {
  return staffCsvTemplate((await admin.db.department.findFirst({ orderBy: { code: "asc" }, select: { code: true } }))?.code);
}

/** What saving would do, with every error and its row number. Changes nothing. */
export async function previewStaffCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = readStaffCsv(csvText(input));
  const planned = await plan(admin.db, rows);
  return describe(planned.steps, [...errors, ...planned.errors], cells);
}

/** Approved lecturers from before the list existed, who have no staff ID yet. */
async function lecturersWithoutRecord(admin: SchoolAdmin) {
  const profiles = await admin.db.facultyProfile.findMany({ where: { staffId: null }, select: { userId: true, departmentId: true } });
  const users = await prisma.user.findMany({ where: { AND: [membersOf(admin.institutionId, "APPROVED"), { id: { in: profiles.map((row) => row.userId) } }] }, select: { id: true, firstName: true, lastName: true } });
  const department = new Map(profiles.map((row) => [row.userId, row.departmentId]));
  return users.map((user) => ({ ...user, departmentId: department.get(user.id)! }));
}

/** Saves the whole file or nothing. Refused while any row has an error. */
export async function saveStaffCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = readStaffCsv(csvText(input));
  if (errors.length) throw fixFirst(errors.length);
  await ensureWorkspace(admin.institutionId);
  const unlisted = await lecturersWithoutRecord(admin);

  let steps: Step[];
  try {
    steps = await admin.db.$transaction(async (tx) => {
      const checked = await plan(tx, rows);
      if (checked.errors.length) throw fixFirst(checked.errors.length);
      // Join them to their row only when there is no doubt: one lecturer and one row with that name in the department.
      const free = checked.steps.filter((step) => !step.userId);
      const isRow = (user: (typeof unlisted)[number], step: Step) => user.departmentId === step.data.departmentId && namesMatch(user, step.data);
      for (const user of unlisted) {
        const matches = free.filter((step) => isRow(user, step));
        if (matches.length === 1 && unlisted.filter((other) => isRow(other, matches[0])).length === 1) matches[0].userId = user.id;
      }
      const created = checked.steps.filter((step) => !step.id);
      if (created.length) await tx.staffRecord.createMany({ data: created.map(({ data, userId }) => ({ ...data, userId })) });
      for (const { id, userId, data, change } of checked.steps) {
        if (id && (change === "updated" || userId)) await tx.staffRecord.update({ where: { id }, data: { ...data, userId } });
        if (userId) await tx.facultyProfile.updateMany({ where: { userId }, data: { staffId: data.staffId, departmentId: data.departmentId } });
      }
      return checked.steps;
    }, { timeout: 60_000 });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("A staff ID in the file is already used by another person. Preview again to see where.");
    throw error;
  }
  await renameAccounts(steps);
  const result = describe(steps, [], cells);
  await auditAcademicChange(admin, { action: "STAFF_LIST_IMPORTED", targetType: "Institution", targetId: admin.institutionId, after: { rows: rows.length, ...result.totals } });
  return result;
}
