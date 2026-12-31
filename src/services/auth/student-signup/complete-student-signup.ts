// src/services/auth/student-signup/complete-student-signup.ts
//
// Step 3 of student sign-up: the student has seen their details and confirms them, choosing a password unless they came
// with Google or Microsoft. Creates the account across the two databases:
//
//   Main AkadVerse DB   User            (identity / authentication)
//   E-Learning DB       StudentProfile  (academic record; StudentProfile.userId === User.id)
//
// The databases can't share a transaction, so it is done defensively:
//   1. everything is re-validated before the first write;
//   2. the token from step 2 is claimed atomically, so two submits can't both succeed;
//   3. the User is written first (the email's unique index arbitrates races), then the profile; if that fails, the User
//      created in THIS call is deleted again and the token is released, so the student can simply retry;
//   4. an older account with no profile (mode "link") only gets the profile attached — no second User, password untouched.

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { assertMembershipNotElsewhere, saveVerifiedMembership } from "@/services/institutions/access";
import { STUDENT_ROLE } from "@/services/auth/signup-otp/config";
import { claimVerifiedSignup, type CompleteSignupInput } from "@/services/auth/signup-otp/verified-signup";
import { hasStudentProfile, joinStudentRecord } from "./student-on-list";
import { recheckStudent } from "./verify-student-signup";

export async function completeStudentSignup(input: CompleteSignupInput) {
  const { pending, passwordHash, release } = await claimVerifiedSignup(input);

  let createdUserId: string | null = null;
  try {
    const { institution, academicAvailable, student } = await recheckStudent(pending);
    let user = await prisma.user.findUnique({ where: { email: pending.email }, select: { id: true, role: true } });
    if (user) await assertMembershipNotElsewhere(user.id, institution.id);
    if (user && user.role !== STUDENT_ROLE) throw conflict("An account with that email already exists.");
    if (!user) {
      // The older account this was going to be attached to is gone, and no password was asked for.
      if (pending.existingUserId) throw badRequest("Your account changed. Please start again.");
      const id = randomUUID();
      try {
        await prisma.user.create({ data: { id, firstName: student.firstName, lastName: student.lastName, email: pending.email, password: passwordHash, role: STUDENT_ROLE } });
      } catch (error) {
        if ((error as { code?: string }).code === "P2002") throw conflict("An account with that email already exists. Please sign in.");
        throw error;
      }
      createdUserId = id;
      user = { id, role: STUDENT_ROLE };
    }
    await saveVerifiedMembership(user.id, institution.id, "student");
    // Already has a profile when an earlier attempt got this far: nothing more to write.
    if (createdUserId || !academicAvailable || !(await hasStudentProfile(institution.id, user.id))) await joinStudentRecord(institution.id, student.id, user.id, academicAvailable);
    await prisma.pendingSignup.deleteMany({ where: { id: pending.id } });
    return { email: pending.email, userId: user.id, created: !!createdUserId };
  } catch (error) {
    if (createdUserId) await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {});
    await release().catch(() => {});
    throw error;
  }
}
