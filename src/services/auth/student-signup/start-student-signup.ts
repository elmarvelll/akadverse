// src/services/auth/student-signup/start-student-signup.ts
//
// Step 1 of student sign-up: validate everything, then email a 6-digit OTP. Nothing is written to `User` or to the
// E-Learning database yet — only a PendingSignup row (hashed OTP + the validated details).
//
// Nothing here trusts the browser: the email is rebuilt from the local part + the STUDENT role's domain, the domain is
// re-checked, and the student must be on the list their university uploaded: their programme and level come from there,
// never from the form.
// For Google sign-ups the identity comes from the server-signed token, never from a typed email.

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict } from "@/lib/service-error";
import { isValidLocalPart } from "@/lib/account-domains";
import { assertMatricAvailable, requireCurrentSession } from "@/services/e-learning/student-management/signup-academics.service";
import { findStudentRecord } from "@/services/e-learning/student-management/student-records";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, STUDENT_ROLE } from "@/services/auth/signup-otp/config";
import { issueSignupOtp } from "@/services/auth/signup-otp/issue-signup-otp";
import { readSignupIdentity } from "@/services/auth/oauth-signup/read-signup-identity";
import { sendSignupOtpEmail, type OtpSender } from "@/services/auth/signup-otp/send-otp-email";

import { registrationInstitution, assertMembershipNotElsewhere } from "@/services/institutions/access";
import { emailMatchesDomain, institutionalEmail } from "@/services/institutions/policy";

export interface StartStudentSignupInput {
  institutionId?: string;
  firstName: string;
  lastName: string;
  localPart?: string;
  password?: string;
  googleToken?: string;
  microsoftToken?: string;
  /** Their matric or registration number. Not needed while the school has E-Learning off. */
  studentNumber?: string;
}

const BCRYPT_ROUNDS = 10;

function cleanName(value: unknown, label: string) {
  const v = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!v) throw badRequest(`Enter your ${label}.`);
  if (v.length > 60) throw badRequest(`Your ${label} is too long.`);
  return v;
}

export async function startStudentSignup(input: StartStudentSignupInput, send: OtpSender = sendSignupOtpEmail) {
  const { institution, domain, academicAvailable } = await registrationInstitution(input.institutionId, "student");
  const identity = await readSignupIdentity(input);

  // ---- identity: who is signing up, and with which email ------------------------------------------------------------
  let email: string;
  let firstName: string;
  let lastName: string;
  let passwordHash: string | null = null;
  if (identity) {
    email = identity.email.trim().toLowerCase();
    firstName = cleanName(input.firstName || identity.firstName, "first name");
    lastName = cleanName(input.lastName || identity.lastName, "last name");
  } else {
    const localPart = String(input.localPart ?? "").trim();
    if (!localPart || !isValidLocalPart(localPart)) throw badRequest("Enter the part of your student email before the @.");
    email = institutionalEmail(localPart, domain); // role -> domain, decided here on the server
    firstName = cleanName(input.firstName, "first name");
    lastName = cleanName(input.lastName, "last name");
    const password = String(input.password ?? "");
    if (password.length < MIN_PASSWORD_LENGTH) throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password.length > MAX_PASSWORD_LENGTH) throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);
    passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  }
  // The one domain rule, applied to the final address whichever way it was produced.
  if (!emailMatchesDomain(email, domain)) throw badRequest("Use the selected institution’s student email domain.");

  // ---- who they are on the university's list -------------------------------------------------------------------------
  // Opened only when needed: a school with E-Learning off has nothing there.
  const academic = () => systemAcademicDatabase(institution.id, "sign-up");
  const record = academicAvailable ? await findStudentRecord(academic(), { firstName, lastName, studentNumber: input.studentNumber }) : null;
  // The account gets the names as the university has them.
  if (record) ({ firstName, lastName } = record);

  // ---- duplicates ---------------------------------------------------------------------------------------------------
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  let existingUserId: string | null = null;
  if (existing) {
    await assertMembershipNotElsewhere(existing.id, institution.id);
    if (existing.role !== STUDENT_ROLE) throw conflict("An account with that email already exists.");
    if (await academic().studentProfile.findUnique({ where: { userId: existing.id } })) throw conflict("You're already registered. Please sign in instead.");
    existingUserId = existing.id; // an older account with no student profile: the profile is attached to it, no second user
  }
  if (record?.userId && record.userId !== existingUserId) {
    if (await prisma.user.findUnique({ where: { id: record.userId }, select: { id: true } })) throw conflict("Someone has already signed up with these details. Sign in with that account, or contact your university if it wasn't you.");
    // That account was deleted since, so the person can sign up again.
    await academic().studentRecord.updateMany({ where: { id: record.id, userId: record.userId }, data: { userId: null } });
  }
  if (record?.matricNumber) await assertMatricAvailable(institution.id, record.matricNumber, existingUserId ?? undefined);

  if (academicAvailable) await requireCurrentSession(institution.id);

  // ---- issue the OTP to this exact address (shared with every account type) ------------------------------------------
  const issued = await issueSignupOtp(
    email,
    {
      role: STUDENT_ROLE,
      authMethod: identity?.authMethod ?? "credentials",
      passwordHash,
      firstName,
      lastName,
      payload: { institutionId: institution.id, studentRecordId: record?.id ?? null },
      existingUserId,
    },
    send,
  );
  return { ...issued, mode: existingUserId ? ("link" as const) : ("create" as const) };
}
