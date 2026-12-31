// src/services/auth/student-signup/verify-student-signup.ts
//
// Step 2 of student sign-up: check the emailed code. Only now, with the email shown to be theirs, does the student see
// what their university has about them. No account exists yet; complete-student-signup.ts makes it.

import type { PendingSignup } from "@prisma/client";
import { badRequest } from "@/lib/service-error";
import { verifyCode } from "@/services/auth/signup-otp/verified-signup";
import { registrationInstitution } from "@/services/institutions/access";
import { findStudentOnList } from "./student-on-list";

/** Checks everything again: the school and its list may have changed since the last step. */
export async function recheckStudent(pending: Pick<PendingSignup, "payload" | "role" | "email">) {
  const { institutionId } = (pending.payload ?? {}) as { institutionId?: string };
  const { institution, academicAvailable } = await registrationInstitution(institutionId, "student");
  if (pending.role !== "student") throw badRequest("This sign-up was for another role. Please start again.");
  return { institution, academicAvailable, student: await findStudentOnList(institution, pending.email) };
}

export function verifyStudentSignup(pendingId: string, code: string) {
  return verifyCode(pendingId, code, async (pending) => {
    const { student, institution } = await recheckStudent(pending);
    return {
      name: [student.firstName, student.otherNames, student.lastName].filter(Boolean).join(" "), email: pending.email, university: institution.name,
      matricNumber: student.matricNumber, regNumber: student.regNumber, department: student.department, programme: student.programme,
      level: student.level, admissionYear: student.admissionYear,
    };
  });
}
export type VerifiedStudent = Awaited<ReturnType<typeof verifyStudentSignup>>;
