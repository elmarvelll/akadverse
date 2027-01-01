// The university's student list (StudentRecord): working out a level, and the academic profile made from it at sign-up, or
// the first time the student opens E-Learning when the school had no academic session yet.
// The institution admin uploads it (services/institutions/school-admin/student-import.service.ts).
import { badRequest, conflict } from "@/lib/service-error";
import type { AcademicDatabase, AcademicTransaction } from "@/services/e-learning/tenancy/database";
import { levelsFor } from "@/services/e-learning/shared/levels";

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

/** Marks the person on the list as signed up. Two people using the same record at once: only one of them changes the row. */
export async function claimStudentRecord(db: AcademicDatabase | AcademicTransaction, recordId: string, userId: string) {
  const claimed = await (db as AcademicTransaction).studentRecord.updateMany({ where: { id: recordId, OR: [{ userId: null }, { userId }] }, data: { userId } });
  if (claimed.count !== 1) throw conflict("Your details changed or were already used to sign up. Please start again, or contact your university.");
}

const CURRENT_SESSION = { where: { isCurrent: true, isActive: true, completedAt: null }, select: { id: true } } as const;

/** Whether an academic profile can be made: it needs the school's current session, which DAPU sets. */
export async function hasCurrentSession(db: AcademicDatabase) {
  return !!(await db.academicSession.findFirst(CURRENT_SESSION));
}

/**
 * The student's academic profile, made now if they signed up before the school had a session (or E-Learning). Null while
 * there still is no session, or when they aren't on the school's list.
 */
export async function ensureStudentProfile(db: AcademicDatabase, userId: string) {
  const find = () => db.studentProfile.findUnique({ where: { userId } });
  const profile = await find();
  if (profile) return profile;
  const record = await db.studentRecord.findFirst({ where: { userId }, select: { id: true } });
  if (!record || !(await hasCurrentSession(db))) return null;
  try {
    return await createProfileFromRecord(db, record.id, userId);
  } catch (error) {
    // A page and its layout can both get here first: use the one the other made.
    const made = await find();
    if (made) return made;
    throw error;
  }
}

/** Gives the account its academic profile from the list, and marks the person on the list as signed up. All or nothing. */
export async function createProfileFromRecord(db: AcademicDatabase, recordId: string, userId: string) {
  const session = await db.academicSession.findFirst(CURRENT_SESSION);
  if (!session) throw badRequest("Your university hasn't set up its academic session yet.");
  try {
    return await db.$transaction(async (tx) => {
      await claimStudentRecord(tx, recordId, userId);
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
