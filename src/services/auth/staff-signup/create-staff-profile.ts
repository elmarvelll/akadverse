// Profiles hold academic details. Creating one never grants a Core staff role.
import { elearningDb } from "@/lib/database/elearning";
import { badRequest, conflict } from "@/lib/service-error";
import { SIGNUP_SCOPE } from "@/services/e-learning/student-management/signup-academics.service";
import type { StaffAccountType } from "@/services/auth/staff-signup/staff-role";

export type StaffRole = StaffAccountType;

export async function assertStaffProfileAvailable(role: StaffRole, departmentId: string | null) {
  if (role !== "dapu" && !departmentId) throw badRequest("Choose a valid college and department.");
  if (role === "hod" && await elearningDb.hodProfile.findUnique({ where: { departmentId: departmentId! } })) {
    throw conflict("That department already has a HOD.");
  }
}

export async function createStaffProfile(userId: string, role: StaffRole, institutionId: string, departmentId: string | null) {
  if (role !== "dapu") {
    if (!departmentId) throw badRequest("Choose a valid college and department.");
    // Revalidate stored selections when the OTP is verified, not just at signup start.
    const department = await elearningDb.department.findUnique({ where: { id: departmentId }, include: { college: true } });
    if (!department || department.institutionId !== institutionId || department.college.institutionId !== institutionId) {
      throw badRequest("Choose a department and college belonging to your institution.");
    }
    if ((SIGNUP_SCOPE.collegeCodes && !SIGNUP_SCOPE.collegeCodes.includes(department.college.code)) ||
        (SIGNUP_SCOPE.departmentCodes && !SIGNUP_SCOPE.departmentCodes.includes(department.code))) {
      throw badRequest("Sign-up isn't open for that college or department yet.");
    }
  }
  await assertStaffProfileAvailable(role, departmentId);
  try {
    if (role === "dapu") return await elearningDb.dapuProfile.create({ data: { userId, institutionId } });
    const data = { userId, institutionId, departmentId: departmentId! };
    return role === "faculty"
      ? await elearningDb.facultyProfile.create({ data })
      : await elearningDb.hodProfile.create({ data });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("A profile already exists for this account or department.");
    throw e;
  }
}

/** Compensation only for a new user created by the current signup attempt. */
export async function removeStaffSignupProfile(userId: string, role: StaffRole, institutionId: string) {
  const where = { userId, institutionId };
  if (role === "dapu") return elearningDb.dapuProfile.deleteMany({ where });
  if (role === "hod") return elearningDb.hodProfile.deleteMany({ where });
  return elearningDb.facultyProfile.deleteMany({ where });
}
