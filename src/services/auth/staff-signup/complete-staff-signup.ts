// src/services/auth/staff-signup/complete-staff-signup.ts
//
// Step 3 of lecturer sign-up: the lecturer has seen their details and confirms them. Creates the account (Main DB User)
// and its lecturer profile (E-Learning DB), with everything taken from the staff list. The institution admin put them on
// that list, so the account is approved at once: nobody has to approve it again.
//
// The databases can't share a transaction, so if something fails, what THIS call made is taken away again (the profile
// first, so it is never left without its account) and the sign-up is released for a retry.

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { conflict, ServiceError } from "@/lib/service-error";
import { claimVerifiedSignup, type CompleteSignupInput } from "@/services/auth/signup-otp/verified-signup";
import { saveVerifiedMembership } from "@/services/institutions/access";
import { joinStaffRecord, leaveStaffRecord } from "./lecturer-on-list";
import { recheckLecturer } from "./verify-staff-signup";

export async function completeStaffSignup(input: CompleteSignupInput) {
  const { pending, passwordHash, release } = await claimVerifiedSignup(input);
  let created: { userId: string; institutionId: string } | null = null;
  try {
    const { institution, lecturer } = await recheckLecturer(pending);
    const id = randomUUID();
    try {
      await prisma.user.create({ data: { id, firstName: lecturer.firstName, lastName: lecturer.lastName, email: pending.email, password: passwordHash, role: "faculty" } });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") throw conflict("An account with that email already exists. Please sign in.");
      throw error;
    }
    created = { userId: id, institutionId: institution.id };
    await saveVerifiedMembership(id, institution.id, "faculty", "APPROVED");
    await joinStaffRecord(institution.id, lecturer.id, id);
    await prisma.pendingSignup.deleteMany({ where: { id: pending.id } });
    return { email: pending.email, userId: id };
  } catch (error) {
    if (created) {
      try {
        await leaveStaffRecord(created.institutionId, created.userId);
        await prisma.user.deleteMany({ where: { id: created.userId } });
      } catch {
        // Not released: a retry now could make a second, half-finished account.
        throw new ServiceError(503, "Sign-up could not be completed safely. Contact support before retrying.");
      }
    }
    await release().catch(() => {});
    throw error;
  }
}
