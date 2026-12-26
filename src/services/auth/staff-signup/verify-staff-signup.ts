// Verified staff signup creates the requested academic profile when E-Learning
// is enabled. The account is the lecturer or DAPU it asked to be, but its membership
// waits for approval (roles plan, phase 5): nothing staff-only, and no student access, until then.
// Core and E-Learning are separate databases; failed attempts are compensated.

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, ServiceError } from "@/lib/service-error";
import { registrationInstitution, saveVerifiedMembership } from "@/services/institutions/access";
import { emailMatchesDomain } from "@/services/institutions/policy";
import { claimSignupOtp } from "@/services/auth/signup-otp/claim-signup-otp";
import { STAFF_ACCOUNT_TYPES, roleGrantedAtSignup, type StaffAccountType } from "@/services/auth/staff-signup/staff-role";
import { createStaffProfile, removeStaffSignupProfile } from "@/services/auth/staff-signup/create-staff-profile";
import type { StaffPayload } from "@/services/auth/staff-signup/start-staff-signup";

export async function verifyStaffSignup(pendingId: string, code: string) {
  const { pending, release } = await claimSignupOtp(pendingId, code);

  let createdUserId: string | null = null;
  let profileContext: { role: StaffAccountType; institutionId: string } | null = null;
  try {
    const payload = pending.payload as unknown as StaffPayload;
    const accountType = payload?.accountType;
    const { institution, domain, academicAvailable } = await registrationInstitution(payload?.institutionId, accountType);
    if (!accountType || !STAFF_ACCOUNT_TYPES.includes(accountType as StaffAccountType) || !emailMatchesDomain(pending.email, domain) || pending.role !== accountType || payload?.accountType !== accountType) {
      throw badRequest("That sign-up isn't valid. Please start again.");
    }
    // E-Learning was switched on since step 1: the lecturer's staff ID is needed first.
    if (academicAvailable && accountType === "faculty" && !payload.departmentId) throw badRequest("Your university's sign-up changed. Please start again.");
    if (!["google", "microsoft", "credentials"].includes(pending.authMethod) ||
        (pending.authMethod === "credentials" && !pending.passwordHash) ||
        (pending.authMethod !== "credentials" && pending.passwordHash !== null)) throw badRequest("That sign-up isn't valid. Please start again.");
    if (await prisma.user.findUnique({ where: { email: pending.email }, select: { id: true } })) throw conflict("An account with that email already exists. Please sign in.");

    // The account takes the role it asked for; the membership below keeps it PENDING until a reviewer approves.
    // The development test account alone is approved at once (staff-role.ts; never in production).
    const id = randomUUID();
    const preApproved = roleGrantedAtSignup(pending.email) === accountType;
    try {
      await prisma.user.create({
        data: {
          id,
          firstName: pending.firstName,
          lastName: pending.lastName,
          email: pending.email,
          password: pending.passwordHash ?? "", // OAuth-only accounts cannot use password login.
          location: payload.location ?? undefined,
          role: accountType,
        },
      });
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") throw conflict("An account with that email already exists. Please sign in.");
      throw e;
    }
    createdUserId = id;

    // Persist the verified request; profile existence does not approve the role.
    await saveVerifiedMembership(id, institution.id, accountType, preApproved ? "APPROVED" : "PENDING");
    if (academicAvailable) {
      profileContext = { role: accountType, institutionId: institution.id };
      await createStaffProfile(id, accountType, institution.id, payload.departmentId, payload.staffRecordId);
    }

    await prisma.pendingSignup.deleteMany({ where: { id: pending.id } });
    // Tell whoever approves them (their HOD, or the institution admins). A failed notice never fails the sign-up.
    if (!preApproved) {
      await import("@/services/institutions/staff-approval/notifications")
        .then(({ notifyStaffReviewers }) => notifyStaffReviewers(institution.id, id, accountType, payload.departmentId ?? null))
        .catch(() => {});
    }
    return { email: pending.email, userId: id };
  } catch (err) {
    if (createdUserId) {
      try {
        // Remove the academic profile first. Do not leave an orphaned staff profile.
        if (profileContext) await removeStaffSignupProfile(createdUserId, profileContext.role, profileContext.institutionId);
        await prisma.user.deleteMany({ where: { id: createdUserId } });
      } catch {
        // Retain the OTP claim while cleanup is incomplete, preventing duplicate retries.
        throw new ServiceError(503, "Sign-up could not be completed safely. Contact support before retrying.");
      }
    }
    await release().catch(() => {});
    throw err;
  }
}
