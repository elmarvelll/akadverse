// src/services/auth/password-reset/complete-password-reset.ts
//
// Step 2 of "forgot password": check the emailed code and set the new password, in one call. A wrong code is counted, an
// expired or used one is refused, and a code changes the password at most once.
//
// An account made with Google has no password ("" in User.password). Completing a reset gives it one: the code proves
// the person owns the mailbox, which is the same proof sign-up asks for. Google sign-in keeps working.

import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound, tooManyRequests } from "@/lib/service-error";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, SIGNUP_OTP_MAX_ATTEMPTS } from "@/services/auth/signup-otp/config";
import { otpMatches } from "@/services/auth/signup-otp/otp";
import { resetOtpScope } from "@/services/auth/password-reset/issue-reset-otp";
import { CLEARED_LOGIN_FAILURES } from "@/services/auth/admin-login/lockout";

const BCRYPT_ROUNDS = 10;

export interface CompletePasswordResetInput {
  resetId: string;
  code: string;
  password: string;
}

export async function completePasswordReset(input: CompletePasswordResetInput): Promise<void> {
  // The password first: one that's too short must not use up a try.
  const password = String(input.password ?? "");
  if (password.length < MIN_PASSWORD_LENGTH) throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  if (password.length > MAX_PASSWORD_LENGTH) throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);

  const row = await prisma.passwordReset.findUnique({ where: { id: String(input.resetId ?? "") } });
  if (!row) throw notFound("That reset has expired. Please start again.");
  if (row.otpAttempts >= SIGNUP_OTP_MAX_ATTEMPTS) throw tooManyRequests("Too many wrong codes. Request a new code to continue.");
  if (row.otpExpiresAt.getTime() < Date.now()) throw badRequest("That code has expired. Request a new one.");
  const code = String(input.code ?? "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) throw badRequest("Enter the 6-digit code.");

  // Take one of the tries BEFORE checking the code, in a single conditional write. Checking first and counting after
  // would let a burst of simultaneous guesses all pass the limit above, and here a lucky guess takes over an account.
  const counted = await prisma.passwordReset.updateMany({
    where: { id: row.id, otpHash: row.otpHash, otpAttempts: { lt: SIGNUP_OTP_MAX_ATTEMPTS } },
    data: { otpAttempts: { increment: 1 } },
  });
  if (counted.count !== 1) throw tooManyRequests("Too many wrong codes. Request a new code to continue.");

  if (!otpMatches(code, resetOtpScope(row.email), row.otpHash)) {
    const left = SIGNUP_OTP_MAX_ATTEMPTS - row.otpAttempts - 1;
    throw badRequest(left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Request a new code to continue.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  // Claim the code and change the password together: if either fails neither happens, and the same code can be retried.
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordReset.updateMany({ where: { id: row.id, otpHash: row.otpHash }, data: { otpHash: `used:${randomUUID()}` } });
    if (claimed.count !== 1) throw conflict("That code was just used. Try signing in with your new password.");
    // Same account AND same address as when the code was sent. A new password also clears an admin sign-in lock;
    // it never re-enables a disabled account.
    const updated = await tx.user.updateMany({ where: { id: row.userId ?? "", email: row.email }, data: { password: passwordHash, ...CLEARED_LOGIN_FAILURES } });
    if (updated.count !== 1) throw notFound("That reset has expired. Please start again.");
    // An admin's sessions from before the reset end on their next read; they sign in again with the new password.
    await tx.user.updateMany({ where: { id: row.userId ?? "", role: { in: ["super_admin", "institution_admin"] } }, data: { sessionsRevokedAt: new Date() } });
    await tx.passwordReset.delete({ where: { id: row.id } });
  });
}
