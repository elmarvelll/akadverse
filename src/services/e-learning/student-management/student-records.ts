// The university's student list (StudentRecord): working out a level, and finding the person who is signing up.
// The institution admin uploads it (services/institutions/school-admin/student-import.service.ts).
import { badRequest, conflict } from "@/lib/service-error";
import type { AcademicDatabase, AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { levelsFor } from "@/services/e-learning/shared/levels";
import { cleanNumber, namesMatch } from "@/services/e-learning/shared/list-matching";

type Reader = Pick<AcademicDatabase | AcademicTransaction, "academicSession">;

/** The year a session started: 2026 for "2026/2027". */
const startYear = (session: { name: string; startDate: Date | null; startYear: number | null }) => session.startYear ?? (Number(/\d{4}/.exec(session.name)?.[0]) || session.startDate?.getUTCFullYear() || null);

/** The year the school's current session started. With no session yet, the one the calendar is in (from August). */
export async function currentAcademicYear(db: Reader, now = new Date()): Promise<number> {
  const session = await (db.academicSession as AcademicDatabase["academicSession"]).findFirst({ where: { isCurrent: true, isActive: true, completedAt: null }, select: { name: true, startDate: true, startYear: true } });
  return (session && startYear(session)) ?? (now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1);
}

/** 100 Level in the year of admission and one more each session, never past the programme's last level. */
export function levelInYear(student: { admissionYear: number; levelShift?: number }, durationYears: number, academicYear: number): number {
  const levels = levelsFor(durationYears);
  const years = academicYear - student.admissionYear + (student.levelShift ?? 0);
  return levels[Math.min(levels.length - 1, Math.max(0, years))];
}

/** The shift that makes `level` the student's level this year. */
export const shiftFor = (level: number, admissionYear: number, academicYear: number) => level / 100 - 1 - (academicYear - admissionYear);

const RECORD = { id: true, firstName: true, lastName: true, otherNames: true, matricNumber: true, regNumber: true, userId: true } as const;

/** The person on the school's list with this number and name. The same message whichever is wrong, so nobody can test numbers. */
export async function findStudentRecord(db: AcademicDatabase, input: { firstName: string; lastName: string; studentNumber: unknown }) {
  if (!String(input.studentNumber ?? "").trim()) throw badRequest("Enter your matric or registration number.");
  const number = cleanNumber(input.studentNumber);
  const rows = number ? await db.studentRecord.findMany({ where: { OR: [{ matricNumber: number }, { regNumber: number }] }, select: RECORD, take: 5 }) : [];
  const found = rows.filter((row) => namesMatch(input, row));
  if (found.length === 1) return found[0];
  if (!rows.length && !(await db.studentRecord.findFirst({ select: { id: true } }))) throw badRequest("Your university hasn't added its student list yet, so students can't sign up. Please try again later.");
  throw badRequest("We couldn't find you on your university's student list. Check that your name and your matric or registration number are the same as in your university's records, or contact your university.");
}

/** Gives the account its academic profile from the list, and marks the person on the list as signed up. All or nothing. */
export async function createProfileFromRecord(db: AcademicDatabase, recordId: string, userId: string) {
  const session = await db.academicSession.findFirst({ where: { isCurrent: true }, select: { id: true } });
  if (!session) throw badRequest("Your university hasn't set up its academic session yet, so students can't sign up. Please try again later.");
  try {
    return await db.$transaction(async (tx) => {
      // Two people using the same record at once: only one of these changes the row.
      const claimed = await tx.studentRecord.updateMany({ where: { id: recordId, OR: [{ userId: null }, { userId }] }, data: { userId } });
      if (claimed.count !== 1) throw conflict("Your details changed or were already used to sign up. Please start again, or contact your university.");
      const record = await tx.studentRecord.findUniqueOrThrow({ where: { id: recordId }, include: { programme: { select: { departmentId: true, durationYears: true } } } });
      const year = await currentAcademicYear(tx);
      const admitted = await tx.academicSession.findFirst({ where: { OR: [{ startYear: record.admissionYear }, { startYear: null, name: { startsWith: `${record.admissionYear}/` } }] }, orderBy: [{ isCurrent: "desc" }, { createdAt: "asc" }], select: { id: true } });
      return tx.studentProfile.create({ data: {
        userId, programmeId: record.programmeId, departmentId: record.programme.departmentId, matricNumber: record.matricNumber,
        level: levelInYear(record, record.programme.durationYears, year),
        // The session they were admitted in, or the current one when AkadVerse doesn't have that session.
        admissionSessionId: admitted?.id ?? session.id,
      } });
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw conflict("A student with that matric number is already registered.");
    throw error;
  }
}
