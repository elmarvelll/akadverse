// The university's student list, uploaded as CSV. Same rules as the structure file: preview before saving, errors with
// row numbers, save all or nothing, uploading again updates and never duplicates or deletes. A row is the same student
// when the reg no or the matric no is. Students who already signed up get the corrected details on their account too.
import { prisma } from "@/lib/database/prisma";
import { conflict } from "@/lib/service-error";
import { ensureWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { levelsFor } from "@/services/e-learning/shared/levels";
import { namesMatch } from "@/services/e-learning/shared/list-matching";
import { currentAcademicYear, levelInYear, shiftFor } from "@/services/e-learning/student-management/student-records";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import type { CsvError } from "./csv";
import { csvText, describe, emailsToKeep, fixFirst, renameAccounts, signupDomain, type Change } from "./list-import";
import { readStudentCsv, studentCsvTemplate, type StudentRow } from "./student-csv";

type Reader = Pick<AcademicTransaction, "programme" | "studentRecord" | "academicSession">;
interface Details { firstName: string; lastName: string; otherNames: string | null; email: string; admissionYear: number; programmeId: string; regNumber: string | null; matricNumber: string | null; levelShift: number }
interface Step { id: string | null; userId: string | null; data: Details; departmentId: string; level: number; change: Change; line: number; programme: string }

/** The domain this school's students have, the one sign-up asks for. */
export const studentDomain = (institutionId: string) => signupDomain(institutionId, "student");

async function plan(db: Reader, rows: StudentRow[]) {
  const emails = rows.map((row) => row.email);
  const regs = rows.flatMap((row) => row.regNumber ?? []), matrics = rows.flatMap((row) => row.matricNumber ?? []);
  const [programmes, existing, year] = await Promise.all([
    db.programme.findMany({ select: { id: true, code: true, name: true, departmentId: true, durationYears: true } }),
    db.studentRecord.findMany({ where: { OR: [{ regNumber: { in: regs } }, { matricNumber: { in: matrics } }, { email: { in: emails } }] } }),
    currentAcademicYear(db),
  ]);
  const byCode = new Map(programmes.map((item) => [item.code.toUpperCase(), item]));
  const byName = Map.groupBy(programmes, (item) => item.name.toLowerCase());
  const byReg = new Map(existing.map((item) => [item.regNumber, item])), byMatric = new Map(existing.map((item) => [item.matricNumber, item]));
  const byEmail = new Map(existing.map((item) => [item.email, item]));

  const errors: CsvError[] = [];
  const steps: Step[] = [];
  const used = new Map<string, number>();
  for (const row of rows) {
    const fail = (message: string) => { errors.push({ line: row.line, message }); };
    const named = byName.get(row.programme.toLowerCase()) ?? [];
    const programme = byCode.get(row.programme.toUpperCase()) ?? (named.length === 1 ? named[0] : undefined);
    if (!programme) { fail(named.length > 1 ? `More than one programme is called "${row.programme}". Use its code.` : `There is no programme "${row.programme}". Use a code or name from Colleges & departments, or add it there first.`); continue; }
    const levels = levelsFor(programme.durationYears);
    if (row.level && !levels.includes(row.level)) { fail(`${programme.name} has 100 to ${levels.at(-1)} Level, so level ${row.level} can't be right.`); continue; }
    const sameReg = row.regNumber ? byReg.get(row.regNumber) : undefined, sameMatric = row.matricNumber ? byMatric.get(row.matricNumber) : undefined;
    if (sameReg && sameMatric && sameReg.id !== sameMatric.id) { fail(`Reg no ${row.regNumber} belongs to ${sameReg.firstName} ${sameReg.lastName}, but matric no ${row.matricNumber} to ${sameMatric.firstName} ${sameMatric.lastName}.`); continue; }
    const current = sameReg ?? sameMatric;
    if (current && used.has(current.id)) { fail(`This is the same student as row ${used.get(current.id)}.`); continue; }
    // Students are told apart by their numbers, so an email can be corrected but never moves to someone else.
    const sameEmail = byEmail.get(row.email);
    if (sameEmail && sameEmail.id !== current?.id) { fail(`School email ${row.email} already belongs to ${sameEmail.firstName} ${sameEmail.lastName} (${sameEmail.matricNumber ?? sameEmail.regNumber}).`); continue; }
    if (current) used.set(current.id, row.line);

    // An empty number in the file never removes one already saved.
    const data: Details = {
      firstName: row.firstName, lastName: row.lastName, otherNames: row.otherNames, email: row.email, admissionYear: row.admissionYear, programmeId: programme.id,
      regNumber: row.regNumber ?? current?.regNumber ?? null, matricNumber: row.matricNumber ?? current?.matricNumber ?? null,
      levelShift: 0,
    };
    // A level in the file that isn't the one the year gives (direct entry, repeating a year) is kept as a shift.
    if (row.level && row.level !== levelInYear(data, programme.durationYears, year)) data.levelShift = shiftFor(row.level, row.admissionYear, year);
    const same = current && (Object.keys(data) as (keyof Details)[]).every((key) => current[key] === data[key]);
    steps.push({ id: current?.id ?? null, userId: current?.userId ?? null, data, departmentId: programme.departmentId, programme: programme.name, line: row.line,
      level: levelInYear(data, programme.durationYears, year), change: !current ? "new" : same ? "unchanged" : "updated" });
  }
  return { errors, steps };
}

const cells = ({ data, programme, level }: Step) => [`${data.firstName} ${data.lastName}`, data.email, data.matricNumber ?? data.regNumber ?? "", programme, String(level)];

/** The template, with the school's own student domain and one of its programme codes in the example rows. */
export async function studentTemplate(admin: SchoolAdmin) {
  const [programme, domain] = await Promise.all([admin.db.programme.findFirst({ orderBy: { code: "asc" }, select: { code: true } }), studentDomain(admin.institutionId)]);
  return studentCsvTemplate(programme?.code, domain);
}

async function readList(admin: SchoolAdmin, input: Record<string, unknown>) {
  const csv = csvText(input), domain = await studentDomain(admin.institutionId);
  return readStudentCsv(csv, domain, await emailsToKeep(admin, "student", domain));
}

/** What saving would do, with every error and its row number. Changes nothing. */
export async function previewStudentCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = await readList(admin, input);
  const planned = await plan(admin.db, rows);
  return describe(planned.steps, [...errors, ...planned.errors], cells);
}

/**
 * Students who were deleted (student-edit.service.ts) and are on the list again get their closed account back. They are the
 * same person when the school email is, or when the matric number and the name are. If this stops halfway, the next upload finishes it.
 */
async function reopenAccounts(admin: SchoolAdmin, steps: Step[]) {
  const waiting = steps.filter((step) => !step.userId);
  if (!waiting.length) return;
  const closed = await prisma.user.findMany({ where: { role: "student", institutionMembership: { is: { institutionId: admin.institutionId, isActive: false } } }, select: { id: true, email: true, firstName: true, lastName: true } });
  if (!closed.length) return;
  const profiles = await admin.db.studentProfile.findMany({ where: { userId: { in: closed.map((user) => user.id) } }, select: { userId: true, matricNumber: true } });
  const matric = new Map(profiles.map((row) => [row.userId, row.matricNumber]));
  for (const user of closed) {
    const step = waiting.find((item) => !item.userId && item.data.email === user.email)
      ?? waiting.find((item) => !item.userId && item.data.matricNumber && item.data.matricNumber === matric.get(user.id) && namesMatch(user, item.data));
    if (!step) continue;
    await prisma.$transaction([
      prisma.institutionMembership.update({ where: { userId: user.id }, data: { isActive: true } }),
      prisma.user.update({ where: { id: user.id }, data: { disabledAt: null } }),
    ]);
    await admin.db.studentRecord.updateMany({ where: { email: step.data.email, userId: null }, data: { userId: user.id } });
    await admin.db.studentProfile.updateMany({ where: { userId: user.id }, data: { programmeId: step.data.programmeId, departmentId: step.departmentId, level: step.level, ...(step.data.matricNumber ? { matricNumber: step.data.matricNumber } : {}) } });
    step.userId = user.id;
  }
}

/** Saves the whole file or nothing. Refused while any row has an error. */
export async function saveStudentCsv(admin: SchoolAdmin, input: Record<string, unknown>) {
  const { rows, errors } = await readList(admin, input);
  if (errors.length) throw fixFirst(errors.length);
  await ensureWorkspace(admin.institutionId);

  // Accounts from before the list existed have a matric number the student typed. They are joined to the list only when
  // the name on the account is the same person's.
  const profiles = await admin.db.studentProfile.findMany({ where: { matricNumber: { in: rows.flatMap((row) => row.matricNumber ?? []) } }, select: { userId: true, matricNumber: true } });
  const accounts = new Map((await prisma.user.findMany({ where: { id: { in: profiles.map((row) => row.userId) }, institutionMembership: { is: { institutionId: admin.institutionId, isActive: true } } }, select: { id: true, firstName: true, lastName: true } })).map((user) => [user.id, user]));
  const accountByMatric = new Map(profiles.map((row) => [row.matricNumber, accounts.get(row.userId)]));

  let steps: Step[];
  try {
    steps = await admin.db.$transaction(async (tx) => {
      const checked = await plan(tx, rows);
      if (checked.errors.length) throw fixFirst(checked.errors.length);
      const joined = new Set((await tx.studentRecord.findMany({ where: { userId: { in: [...accounts.keys()] } }, select: { userId: true } })).map((row) => row.userId));
      for (const step of checked.steps) {
        const account = step.userId ? undefined : accountByMatric.get(step.data.matricNumber);
        if (account && !joined.has(account.id) && namesMatch(account, step.data)) step.userId = account.id;
      }
      const created = checked.steps.filter((step) => !step.id);
      if (created.length) await tx.studentRecord.createMany({ data: created.map(({ data, userId }) => ({ ...data, userId })) });
      for (const step of checked.steps) {
        if (step.id && (step.change === "updated" || step.userId)) await tx.studentRecord.update({ where: { id: step.id }, data: { ...step.data, userId: step.userId } });
        if (!step.userId) continue;
        await tx.studentProfile.updateMany({ where: { userId: step.userId }, data: { programmeId: step.data.programmeId, departmentId: step.departmentId, level: step.level, ...(step.data.matricNumber ? { matricNumber: step.data.matricNumber } : {}) } });
      }
      return checked.steps;
    }, { timeout: 60_000 });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("A school email, reg no or matric no in the file is already used by another student. Preview again to see where.");
    throw error;
  }
  await reopenAccounts(admin, steps);
  await renameAccounts(steps);
  const result = describe(steps, [], cells);
  await auditAcademicChange(admin, { action: "STUDENT_LIST_IMPORTED", targetType: "Institution", targetId: admin.institutionId, after: { rows: rows.length, ...result.totals } });
  return result;
}
