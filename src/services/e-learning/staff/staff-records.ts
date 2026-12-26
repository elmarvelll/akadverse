// The university's staff list (StaffRecord): finding the lecturer who is signing up. The institution admin uploads it
// (services/institutions/school-admin/staff-import.service.ts). Being on it never approves anyone: that stays a decision.
import { badRequest, conflict } from "@/lib/service-error";
import type { AcademicDatabase } from "@/services/e-learning/tenancy/database";
import { cleanNumber, namesMatch } from "@/services/e-learning/shared/list-matching";

/** The person on the school's list with this staff ID and name. The same message whichever is wrong, so nobody can test IDs. */
export async function findStaffRecord(db: AcademicDatabase, input: { firstName: string; lastName: string; staffId: unknown }) {
  if (!String(input.staffId ?? "").trim()) throw badRequest("Enter your staff ID.");
  const staffId = cleanNumber(input.staffId);
  const row = staffId ? await db.staffRecord.findFirst({ where: { staffId }, select: { id: true, firstName: true, lastName: true, otherNames: true, departmentId: true, userId: true } }) : null;
  if (row && namesMatch(input, row)) return row;
  if (!row && !(await db.staffRecord.findFirst({ select: { id: true } }))) throw badRequest("Your university hasn't added its staff list yet, so lecturers can't sign up. Please try again later.");
  throw badRequest("We couldn't find you on your university's staff list. Check that your name and staff ID are the same as in your university's records, or contact your university.");
}

/** Gives the account its lecturer profile from the list, and marks the person on the list as signed up. All or nothing. */
export async function createLecturerFromRecord(db: AcademicDatabase, recordId: string, userId: string) {
  try {
    return await db.$transaction(async (tx) => {
      // Two people using the same record at once: only one of these changes the row.
      const claimed = await tx.staffRecord.updateMany({ where: { id: recordId, OR: [{ userId: null }, { userId }] }, data: { userId } });
      if (claimed.count !== 1) throw conflict("Your details changed or were already used to sign up. Please start again, or contact your university.");
      const record = await tx.staffRecord.findUniqueOrThrow({ where: { id: recordId }, select: { departmentId: true, staffId: true } });
      return tx.facultyProfile.create({ data: { userId, ...record } });
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw conflict("A lecturer with that staff ID is already registered.");
    throw error;
  }
}
