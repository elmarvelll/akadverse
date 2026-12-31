// src/services/auth/student-signup/start-student-signup.ts
//
// Step 1 of student sign-up: the school and the email, then a 6-digit code to that email. Nothing is written to `User` or
// to the E-Learning database yet — only a PendingSignup row with the hashed code.
//
// The email (typed, or from the signed Google/Microsoft token) must be on the list the university uploaded. Its domain is
// checked when it goes on that list, not here: someone added before a domain change can still sign up. No details about the student are returned here: whoever is
// typing hasn't shown that the email is theirs yet.

import { prisma } from "@/lib/database/prisma";
import { conflict } from "@/lib/service-error";
import { assertMatricAvailable } from "@/services/e-learning/student-management/signup-academics.service";
import { STUDENT_ROLE } from "@/services/auth/signup-otp/config";
import { issueSignupOtp } from "@/services/auth/signup-otp/issue-signup-otp";
import { readSignupIdentity } from "@/services/auth/oauth-signup/read-signup-identity";
import { sendSignupOtpEmail, type OtpSender } from "@/services/auth/signup-otp/send-otp-email";
import { registrationInstitution, assertMembershipNotElsewhere } from "@/services/institutions/access";
import { typedSchoolEmail } from "@/services/institutions/policy";
import { alreadyRegistered, findStudentOnList, freeStudentRecord, hasStudentProfile } from "./student-on-list";

export interface StartStudentSignupInput {
  institutionId?: string;
  /** The part before the @, or the whole address when it isn't on the school's current domain. */
  localPart?: string;
  googleToken?: string;
  microsoftToken?: string;
}

export async function startStudentSignup(input: StartStudentSignupInput, send: OtpSender = sendSignupOtpEmail) {
  const { institution, domain } = await registrationInstitution(input.institutionId, "student");
  const identity = await readSignupIdentity(input);

  const email = identity ? identity.email.trim().toLowerCase() : typedSchoolEmail(input.localPart, domain);
  const student = await findStudentOnList(institution, email);

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existing) {
    await assertMembershipNotElsewhere(existing.id, institution.id);
    if (existing.role !== STUDENT_ROLE) throw conflict("An account with that email already exists.");
    // An older account with no student profile gets one attached; it never becomes a second user.
    // Someone who signed up before the school had a session has no profile yet either, but is on the list as signed up.
    if (student.userId === existing.id || await hasStudentProfile(institution.id, existing.id)) throw alreadyRegistered();
  }
  if (student.userId && student.userId !== existing?.id) {
    if (await prisma.user.findUnique({ where: { id: student.userId }, select: { id: true } })) throw conflict("Someone has already signed up with these details. Sign in with that account, or contact your university if it wasn't you.");
    await freeStudentRecord(institution.id, student);
  }
  if (student.matricNumber) await assertMatricAvailable(institution.id, student.matricNumber, existing?.id);

  const issued = await issueSignupOtp(
    email,
    {
      role: STUDENT_ROLE,
      authMethod: identity?.authMethod ?? "credentials",
      passwordHash: null, // chosen in the last step
      firstName: student.firstName,
      lastName: student.lastName,
      payload: { institutionId: institution.id },
      existingUserId: existing?.id ?? null,
    },
    send,
  );
  return { ...issued, mode: existing ? ("link" as const) : ("create" as const) };
}
