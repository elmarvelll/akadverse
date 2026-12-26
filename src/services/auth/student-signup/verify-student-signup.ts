// src/services/auth/student-signup/verify-student-signup.ts
//
// Step 2 of student sign-up: check the OTP, then create the account across the two databases.
//
//   Main AkadVerse DB   User            (identity / authentication)
//   E-Learning DB       StudentProfile  (academic record; StudentProfile.userId === User.id)
//
// The databases can't share a transaction, so it is done defensively:
//   1. everything is re-validated before the first write;
//   2. the OTP is CLAIMED atomically (src/services/auth/signup-otp/claim-signup-otp.ts — shared by every account type);
//   3. the User is written first with a pre-generated id (the email's unique index arbitrates races), then the
//      StudentProfile; if the profile write fails, the User created in THIS call is deleted again and the OTP claim
//      is released, so the student can simply retry and no half-made account is left behind;
//   4. an older account with no profile (mode "link") only gets the profile attached — no second User, password untouched.

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { badRequest, conflict } from "@/lib/service-error";
import { registrationInstitution, assertMembershipNotElsewhere, saveVerifiedMembership } from "@/services/institutions/access";
import { emailMatchesDomain } from "@/services/institutions/policy";
import { createProfileFromRecord } from "@/services/e-learning/student-management/student-records";
import { STUDENT_ROLE } from "@/services/auth/signup-otp/config";
import { claimSignupOtp } from "@/services/auth/signup-otp/claim-signup-otp";

interface Payload {
  institutionId: string;
  /** The person on the university's student list, found in step 1. Null when the school has E-Learning off. */
  studentRecordId: string | null;
}

export async function verifyStudentSignup(pendingId: string, code: string) {
  const { pending, release } = await claimSignupOtp(pendingId, code);

  let createdUserId: string | null = null;
  try {
    // Re-validate: the world may have changed since step 1 (the server never trusts the stored copy blindly either).
    const payload = pending.payload as unknown as Payload;
    const { institution, domain, academicAvailable } = await registrationInstitution(payload?.institutionId, "student");
    if (pending.role !== "student" || !emailMatchesDomain(pending.email, domain)) throw badRequest("Institution or domain configuration changed. Please start again.");
    // E-Learning was switched on since step 1, or the code is from before the student list: the details are needed first.
    if (academicAvailable && !payload.studentRecordId) throw badRequest("Your university's sign-up changed. Please start again.");
    const academic = () => systemAcademicDatabase(institution.id, "sign-up");

    let user = await prisma.user.findUnique({ where: { email: pending.email }, select: { id: true, role: true } });
    if (user) await assertMembershipNotElsewhere(user.id, institution.id);
    if (user && user.role !== STUDENT_ROLE) throw conflict("An account with that email already exists.");
    if (academicAvailable && user && (await academic().studentProfile.findUnique({ where: { userId: user.id } }))) {
      // Already fully registered (e.g. an earlier attempt finished): idempotent success, nothing more to write.
      await saveVerifiedMembership(user.id, institution.id, "student");
      await prisma.pendingSignup.deleteMany({ where: { id: pending.id } });
      return { email: pending.email, userId: user.id, created: false };
    }

    if (!user) {
      const id = randomUUID();
      try {
        await prisma.user.create({
          data: {
            id,
            firstName: pending.firstName,
            lastName: pending.lastName,
            email: pending.email,
            password: pending.passwordHash ?? "", // OAuth accounts have no password.
            role: STUDENT_ROLE,
          },
        });
      } catch (e) {
        if ((e as { code?: string }).code === "P2002") throw conflict("An account with that email already exists. Please sign in.");
        throw e;
      }
      createdUserId = id;
      user = { id, role: STUDENT_ROLE };
    }

    await saveVerifiedMembership(user.id, institution.id, "student");
    if (academicAvailable) await createProfileFromRecord(academic(), payload.studentRecordId!, user.id);
    await prisma.pendingSignup.deleteMany({ where: { id: pending.id } });
    return { email: pending.email, userId: user.id, created: !!createdUserId };
  } catch (err) {
    // Undo only what THIS call created, then let the student retry with the same code.
    if (createdUserId) await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {});
    await release().catch(() => {});
    throw err;
  }
}
