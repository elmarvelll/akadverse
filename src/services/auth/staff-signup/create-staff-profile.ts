// Profiles hold academic details. Creating one never grants a Core staff role.
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict } from "@/lib/service-error";
import { SIGNUP_SCOPE } from "@/services/e-learning/student-management/signup-academics.service";
import type { StaffAccountType } from "@/services/auth/staff-signup/staff-role";

export type StaffRole = StaffAccountType;

// Sign-up runs before the person is a member: the school is the one the sign-up chose, checked by
// registrationInstitution(), and everything goes through its client (phase 2 step 8).
const schoolDb = (institutionId: string) => systemAcademicDatabase(institutionId, "sign-up");

export async function assertStaffProfileAvailable(institutionId: string, role: StaffRole, departmentId: string | null) {
  if (role !== "dapu" && !departmentId) throw badRequest("Choose a valid college and department.");
  if (role === "hod" && await schoolDb(institutionId).hodProfile.findUnique({ where: { departmentId: departmentId! } })) {
    throw conflict("That department already has a HOD.");
  }
}

export async function createStaffProfile(userId: string, role: StaffRole, institutionId: string, departmentId: string | null) {
  if (role !== "dapu") {
    if (!departmentId) throw badRequest("Choose a valid college and department.");
    // Revalidate stored selections when the OTP is verified, not just at signup start.
    const department = await schoolDb(institutionId).department.findUnique({ where: { id: departmentId }, include: { college: true } });
    if (!department) {
      throw badRequest("Choose a department and college belonging to your institution.");
    }
    if ((SIGNUP_SCOPE.collegeCodes && !SIGNUP_SCOPE.collegeCodes.includes(department.college.code)) ||
        (SIGNUP_SCOPE.departmentCodes && !SIGNUP_SCOPE.departmentCodes.includes(department.code))) {
      throw badRequest("Sign-up isn't open for that college or department yet.");
    }
  }
  await assertStaffProfileAvailable(institutionId, role, departmentId);
  const db = schoolDb(institutionId);
  try {
    if (role === "dapu") return await db.dapuProfile.create({ data: { userId } });
    const data = { userId, departmentId: departmentId! };
    return role === "faculty"
      ? await db.facultyProfile.create({ data })
      : await db.hodProfile.create({ data });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("A profile already exists for this account or department.");
    throw e;
  }
}

/** Compensation only for a new user created by the current signup attempt. */
export async function removeStaffSignupProfile(userId: string, role: StaffRole, institutionId: string) {
  const db = schoolDb(institutionId);
  const where = { userId };
  if (role === "dapu") return db.dapuProfile.deleteMany({ where });
  if (role === "hod") return db.hodProfile.deleteMany({ where });
  return db.facultyProfile.deleteMany({ where });
}
