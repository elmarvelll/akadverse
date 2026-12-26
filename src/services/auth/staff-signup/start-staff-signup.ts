// src/services/auth/staff-signup/start-staff-signup.ts
//
// Step 1 of Faculty / HOD / DAPU sign-up: validate everything, then email a 6-digit OTP to the exact address being signed
// up (shared OTP machinery: src/services/auth/signup-otp). Nothing is written to `User` or to the E-Learning database yet —
// only a PendingSignup row (hashed OTP + the validated details).
//
// Nothing here trusts the browser: the email is rebuilt from the local part + the chosen account type's domain and
// re-checked, and a lecturer must be on the staff list their university uploaded: their department comes from there, never
// from the form. DAPU is university-wide and has no department.

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { isValidLocalPart } from "@/lib/account-domains";
import { findLecturerOnList } from "@/services/auth/staff-signup/create-staff-profile";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/services/auth/signup-otp/config";
import { issueSignupOtp } from "@/services/auth/signup-otp/issue-signup-otp";
import { sendSignupOtpEmail, type OtpSender } from "@/services/auth/signup-otp/send-otp-email";
import { registrationInstitution } from "@/services/institutions/access";
import { readSignupIdentity } from "@/services/auth/oauth-signup/read-signup-identity";
import { emailMatchesDomain, institutionalEmail } from "@/services/institutions/policy";
import { STAFF_ACCOUNT_TYPES, type StaffAccountType } from "@/services/auth/staff-signup/staff-role";

export interface StartStaffSignupInput {
  institutionId?: string;
  accountType: StaffAccountType;
  localPart?: string;
  firstName: string;
  lastName: string;
  password?: string;
  googleToken?: string;
  microsoftToken?: string;
  location?: string;
  /** A lecturer's staff ID. Not needed while the school has E-Learning off. */
  staffId?: string;
}

export interface StaffPayload {
  institutionId: string;
  accountType: StaffAccountType;
  departmentId: string | null;
  /** The lecturer on the university's staff list. */
  staffRecordId?: string | null;
  location: string | null;
}

const BCRYPT_ROUNDS = 10;

function cleanName(value: unknown, label: string) {
  const v = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!v) throw badRequest(`Enter your ${label}.`);
  if (v.length > 60) throw badRequest(`Your ${label} is too long.`);
  return v;
}

export async function startStaffSignup(input: StartStaffSignupInput, send: OtpSender = sendSignupOtpEmail) {
  const accountType = input.accountType;
  if (!STAFF_ACCOUNT_TYPES.includes(accountType)) throw badRequest("Choose Lecturer or DAPU. HODs are lecturers appointed by DAPU, so they sign up as lecturers.");

  const { institution, domain, academicAvailable } = await registrationInstitution(input.institutionId, accountType);
  const identity = await readSignupIdentity(input);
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
    if (!localPart || !isValidLocalPart(localPart)) throw badRequest("Enter the part of your institutional email before the @.");
    email = institutionalEmail(localPart, domain);
    firstName = cleanName(input.firstName, "first name");
    lastName = cleanName(input.lastName, "last name");
    const password = String(input.password ?? "");
    if (password.length < MIN_PASSWORD_LENGTH) throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password.length > MAX_PASSWORD_LENGTH) throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);
    passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  }
  if (!emailMatchesDomain(email, domain)) throw badRequest("Your verified email does not match the selected institution's domain for this staff role.");
  const location = String(input.location ?? "").trim().slice(0, 120) || null;

  // The account gets the names and the department as the university has them.
  let departmentId: string | null = null;
  let staffRecordId: string | null = null;
  if (academicAvailable && accountType === "faculty") {
    const record = await findLecturerOnList(institution.id, { firstName, lastName, staffId: input.staffId });
    ({ firstName, lastName, departmentId } = record);
    staffRecordId = record.id;
  }

  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) throw conflict("An account with that email already exists.");
  // Email ownership grants no staff role, including in development.

  const payload: StaffPayload = { institutionId: institution.id, accountType, departmentId, staffRecordId, location };
  return issueSignupOtp(
    email,
    { role: accountType, authMethod: identity?.authMethod ?? "credentials", passwordHash, firstName, lastName, payload: { ...payload } },
    send,
  );
}
