// The university's staff list, uploaded as CSV. Same rules as the student list: preview before saving, errors with row
// numbers, save all or nothing, uploading again updates by staff ID and never duplicates or deletes. Lecturers who
// already signed up get the corrected details on their account too. Everyone on the list is a lecturer, and being on it
// is the approval: they sign up with the school email it has. An account from when people signed up as DAPU becomes a
// lecturer account here, keeping DAPU, because the list says which department they are in. An account that was waiting
// for approval, or rejected, is approved when the list has its school email, and one that was closed by deleting the person
// (staff-edit.service.ts) opens again.
import { prisma } from "@/lib/database/prisma";
import { conflict } from "@/lib/service-error";
import { ensureWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { namesMatch } from "@/services/e-learning/shared/list-matching";
import { approveStaffOnList } from "@/services/institutions/staff-approval/staff-approval.service";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import type { CsvError } from "./csv";
import { membersOf } from "./directory.service";
import { csvText, describe, emailsToKeep, fixFirst, renameAccounts, signupDomain, type Change } from "./list-import";
import { readStaffCsv, staffCsvTemplate, type StaffRow } from "./staff-csv";

type Reader = Pick<AcademicTransaction, "department" | "staffRecord" | "facultyProfile" | "hodProfile">;
interface Details { firstName: string; lastName: string; otherNames: string | null; email: string; staffId: string; departmentId: string }
interface Step { id: string | null; userId: string | null; data: Details; department: string; change: Change; line: number }

async function plan(db: Reader, rows: StaffRow[]) {
  const [departments, existing] = await Promise.all([
    db.department.findMany({ select: { id: true, code: true, name: true } }),
    db.staffRecord.findMany({ where: { OR: [{ staffId: { in: rows.map((row) => row.staffId) } }, { email: { in: rows.map((row) => row.email) } }] } }),
  ]);
  const byCode = new Map(departments.map((item) => [item.code.toUpperCase(), item]));
  const byName = Map.groupBy(departments, (item) => item.name.toLowerCase());
  const byStaffId = new Map(existing.map((item) => [item.staffId, item]));
  const byEmail = new Map(existing.map((item) => [item.email, item]));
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
    // People are told apart by staff ID, so an email can be corrected but never moves to someone else.
    const sameEmail = byEmail.get(row.email);
    if (sameEmail && sameEmail.id !== current?.id) { errors.push({ line: row.line, message: `School email ${row.email} already belongs to ${sameEmail.firstName} ${sameEmail.lastName} (${sameEmail.staffId}).` }); continue; }
    const role = current?.userId ? holds.get(current.userId) : undefined;
    if (role && role.departmentId !== department.id) { errors.push({ line: row.line, message: `${row.firstName} ${row.lastName} is ${role.role} of another department. End that role first, then move them to ${department.name}.` }); continue; }
    const data: Details = { firstName: row.firstName, lastName: row.lastName, otherNames: row.otherNames, email: row.email, staffId: row.staffId, departmentId: department.id };
    const same = current && (Object.keys(data) as (keyof Details)[]).every((key) => current[key] === data[key]);
    steps.push({ id: current?.id ?? null, userId: current?.userId ?? null, data, department: department.name, line: row.line, change: !current ? "new" : same ? "unchanged" : "updated" });
  }
  return { errors, steps };
}
const cells = ({ data, department }: Step) => [`${data.firstName} ${data.lastName}`, data.email, data.staffId, department];

/** The template, with the school's own staff domain and one of its department codes in the example rows. */
export async function staffTemplate(admin: SchoolAdmin) {
  const [department, domain] = await Promise.all([admin.db.department.findFirst({ orderBy: { code: "asc" }, select: { code: true } }), signupDomain(admin.institutionId, "faculty")]);
  return staffCsvTemplate(department?.code, domain);
}

async function readList(admin: SchoolAdmin, input: Record<string, unknown>) {
  const csv = csvText(input), domain = await signupDomain(admin.institutionId, "faculty");
  return readStaffCsv(csv, domain, await emailsToKeep(admin, "faculty", domain));
}

/** What saving would do, with every error and its row number. Changes nothing. */
export async function previewStaffCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = await readList(admin, input);
  const planned = await plan(admin.db, rows);
  return describe(planned.steps, [...errors, ...planned.errors], cells);
}

/** Lecturers and DAPU from before the list existed, who aren't on it yet. DAPU accounts have no department. */
async function staffWithoutRecord(admin: SchoolAdmin) {
  const users = await prisma.user.findMany({ where: { disabledAt: null, role: { in: ["faculty", "dapu"] }, institutionMembership: { is: { institutionId: admin.institutionId, isActive: true } } }, select: { id: true, email: true, firstName: true, lastName: true, institutionMembership: { select: { staffStatus: true } } } });
  const mine = { userId: { in: users.map((user) => user.id) } };
  const [profiles, listed] = await Promise.all([
    admin.db.facultyProfile.findMany({ where: mine, select: { userId: true, departmentId: true } }),
    admin.db.staffRecord.findMany({ where: mine, select: { userId: true } }),
  ]);
  const department = new Map(profiles.map((row) => [row.userId, row.departmentId])), onList = new Set(listed.map((row) => row.userId));
  return users.filter((user) => !onList.has(user.id)).map(({ institutionMembership, ...user }) => ({ ...user, approved: institutionMembership?.staffStatus === "APPROVED", departmentId: department.get(user.id) ?? null }));
}

/** Accounts on the list that still have the old DAPU role become lecturers who are DAPU. Uploading again finishes one that stopped halfway. */
async function convertDapuAccounts(admin: SchoolAdmin, userIds: string[]) {
  const accounts = await prisma.user.findMany({ where: { ...membersOf(admin.institutionId, "APPROVED"), id: { in: userIds }, role: "dapu" }, select: { id: true } });
  for (const { id } of accounts) {
    await admin.db.dapuProfile.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
    await prisma.$transaction([
      prisma.user.update({ where: { id }, data: { role: "faculty" } }),
      prisma.institutionMembership.update({ where: { userId: id }, data: { requestedRole: "faculty" } }),
    ]);
  }
}

/**
 * Lecturers who were deleted (staff-edit.service.ts) and are on the list again with the same school email get their closed
 * account back. If this stops halfway, the next upload finishes it: by then the account is open but not on the list.
 */
async function reopenAccounts(admin: SchoolAdmin, steps: Step[]) {
  const waiting = new Map(steps.filter((step) => !step.userId).map((step) => [step.data.email, step]));
  const closed = await prisma.user.findMany({ where: { email: { in: [...waiting.keys()] }, role: { in: ["faculty", "dapu"] }, institutionMembership: { is: { institutionId: admin.institutionId, isActive: false } } }, select: { id: true, email: true } });
  for (const { id, email } of closed) {
    const step = waiting.get(email)!, { staffId, departmentId } = step.data;
    // First, because nothing in the E-Learning database can point at a closed account.
    await prisma.$transaction([
      prisma.institutionMembership.update({ where: { userId: id }, data: { isActive: true } }),
      prisma.user.update({ where: { id }, data: { disabledAt: null } }),
    ]);
    await admin.db.staffRecord.updateMany({ where: { email, userId: null }, data: { userId: id } });
    await admin.db.facultyProfile.upsert({ where: { userId: id }, create: { userId: id, staffId, departmentId }, update: { staffId, departmentId } });
    step.userId = id;
  }
}

/** Saves the whole file or nothing. Refused while any row has an error. */
export async function saveStaffCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = await readList(admin, input);
  if (errors.length) throw fixFirst(errors.length);
  await ensureWorkspace(admin.institutionId);
  const unlisted = await staffWithoutRecord(admin);

  let steps: Step[];
  try {
    steps = await admin.db.$transaction(async (tx) => {
      const checked = await plan(tx, rows);
      if (checked.errors.length) throw fixFirst(checked.errors.length);
      // The school email says whose row it is. Without that, only when there is no doubt: one lecturer and one row with
      // that name in the department, and never for an account nobody approved. Someone who holds a role in another department stays unjoined until it ends.
      const advising = new Map((await tx.facultyProfile.findMany({ where: { userId: { in: unlisted.map((user) => user.id) }, isLevelAdviser: true }, select: { userId: true, departmentId: true } })).map((row) => [row.userId, row.departmentId]));
      const heading = new Map((await tx.hodProfile.findMany({ where: { userId: { in: unlisted.map((user) => user.id) } }, select: { userId: true, departmentId: true } })).map((row) => [row.userId, row.departmentId]));
      const canJoin = (user: (typeof unlisted)[number], step: Step) => (heading.get(user.id) ?? advising.get(user.id) ?? step.data.departmentId) === step.data.departmentId;
      const free = checked.steps.filter((step) => !step.userId);
      const left = unlisted.filter((user) => {
        const step = free.find((item) => item.data.email === user.email);
        if (step && canJoin(user, step)) step.userId = user.id;
        return !step;
      });
      const isRow = (user: (typeof unlisted)[number], step: Step) => !step.userId && user.approved && user.departmentId === step.data.departmentId && namesMatch(user, step.data);
      const matches = left.map((user) => ({ user, steps: free.filter((step) => isRow(user, step)) })).filter((match) => match.steps.length === 1);
      for (const { user, steps: [step] } of matches) if (matches.filter((other) => other.steps[0] === step).length === 1) step.userId = user.id;
      const created = checked.steps.filter((step) => !step.id);
      if (created.length) await tx.staffRecord.createMany({ data: created.map(({ data, userId }) => ({ ...data, userId })) });
      for (const { id, userId, data, change } of checked.steps) {
        if (id && (change === "updated" || userId)) await tx.staffRecord.update({ where: { id }, data: { ...data, userId } });
        if (userId) await tx.facultyProfile.upsert({ where: { userId }, create: { userId, staffId: data.staffId, departmentId: data.departmentId }, update: { staffId: data.staffId, departmentId: data.departmentId } });
      }
      return checked.steps;
    }, { timeout: 60_000 });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("A school email or staff ID in the file is already used by another person. Preview again to see where.");
    throw error;
  }
  await reopenAccounts(admin, steps);
  await approveStaffOnList(admin, steps.flatMap(({ userId, data }) => userId ? [{ userId, email: data.email, departmentId: data.departmentId }] : []));
  await convertDapuAccounts(admin, steps.flatMap((step) => step.userId ?? []));
  await renameAccounts(steps);
  const result = describe(steps, [], cells);
  await auditAcademicChange(admin, { action: "STAFF_LIST_IMPORTED", targetType: "Institution", targetId: admin.institutionId, after: { rows: rows.length, ...result.totals } });
  return result;
}
