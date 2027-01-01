// src/services/auth/staff-signup/start-staff-signup.ts
//
// Step 1 of lecturer sign-up, the same as students': the school and the email, then a 6-digit code to that email. Nothing
// is written to `User` or to the E-Learning database yet — only a PendingSignup row with the hashed code.
//
// Lecturers are the only staff who sign up. HOD and DAPU are given to a lecturer afterwards
// (services/e-learning/tenancy/responsibilities.ts). The email must be on the staff list the university uploaded
// (its domain is checked when it goes on that list, not here), and no details are returned here: whoever is typing hasn't shown that the email is theirs yet.

import { prisma } from "@/lib/database/prisma";
import { conflict } from "@/lib/service-error";
import { issueSignupOtp } from "@/services/auth/signup-otp/issue-signup-otp";
import { readSignupIdentity } from "@/services/auth/oauth-signup/read-signup-identity";
import { sendSignupOtpEmail, type OtpSender } from "@/services/auth/signup-otp/send-otp-email";
import { registrationInstitution } from "@/services/institutions/access";
import { typedSchoolEmail } from "@/services/institutions/policy";
import { findLecturerOnList, freeStaffRecord } from "./lecturer-on-list";

export interface StartStaffSignupInput {
  institutionId?: string;
  /** The part before the @, or the whole address when it isn't on the school's current domain. */
  localPart?: string;
  googleToken?: string;
  microsoftToken?: string;
}

export async function startStaffSignup(input: StartStaffSignupInput, send: OtpSender = sendSignupOtpEmail) {
  const { institution, domain } = await registrationInstitution(input.institutionId, "faculty");
  const identity = await readSignupIdentity(input);

  const email = identity ? identity.email.trim().toLowerCase() : typedSchoolEmail(input.localPart, domain);
  const lecturer = await findLecturerOnList(institution, email);
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) throw conflict("You're already registered. Please sign in instead.");
  if (lecturer.userId) {
    if (await prisma.user.findUnique({ where: { id: lecturer.userId }, select: { id: true } })) throw conflict("Someone has already signed up with these details. Sign in with that account, or contact your university if it wasn't you.");
    await freeStaffRecord(institution.id, lecturer);
  }

  const issued = await issueSignupOtp(
    email,
    {
      role: "faculty",
      authMethod: identity?.authMethod ?? "credentials",
      passwordHash: null, // chosen in the last step
      firstName: lecturer.firstName,
      lastName: lecturer.lastName,
      payload: { institutionId: institution.id },
    },
    send,
  );
  return { ...issued, mode: "create" as const };
}
