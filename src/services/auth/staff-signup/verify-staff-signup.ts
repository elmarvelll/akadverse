// src/services/auth/staff-signup/verify-staff-signup.ts
//
// Step 2 of lecturer sign-up: check the emailed code, then show the lecturer what their university has about them. No
// account exists yet; complete-staff-signup.ts makes it.

import type { PendingSignup } from "@prisma/client";
import { badRequest } from "@/lib/service-error";
import { verifyCode } from "@/services/auth/signup-otp/verified-signup";
import { registrationInstitution } from "@/services/institutions/access";
import { findLecturerOnList } from "./lecturer-on-list";

/** Checks everything again: the school and its list may have changed since the last step. */
export async function recheckLecturer(pending: Pick<PendingSignup, "payload" | "role" | "email">) {
  const { institutionId } = (pending.payload ?? {}) as { institutionId?: string };
  const { institution } = await registrationInstitution(institutionId, "faculty");
  if (pending.role !== "faculty") throw badRequest("This sign-up was for another role. Please start again.");
  return { institution, lecturer: await findLecturerOnList(institution, pending.email) };
}

export function verifyStaffSignup(pendingId: string, code: string) {
  return verifyCode(pendingId, code, async (pending) => {
    const { lecturer, institution } = await recheckLecturer(pending);
    return {
      name: [lecturer.firstName, lecturer.otherNames, lecturer.lastName].filter(Boolean).join(" "), email: pending.email, university: institution.name,
      staffId: lecturer.staffId, department: lecturer.department,
    };
  });
}
export type VerifiedLecturer = Awaited<ReturnType<typeof verifyStaffSignup>>;
