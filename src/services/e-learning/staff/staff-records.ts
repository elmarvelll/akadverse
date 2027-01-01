// The university's staff list (StaffRecord), uploaded by the institution admin
// (services/institutions/school-admin/staff-import.service.ts). Everyone on it is a lecturer.
import { conflict } from "@/lib/service-error";
import type { AcademicDatabase } from "@/services/e-learning/tenancy/database";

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
