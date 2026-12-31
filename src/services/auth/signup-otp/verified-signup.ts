// src/services/auth/signup-otp/verified-signup.ts
//
// Between the emailed code and the account: once the code is right, the person sees what their university has about them
// and confirms it. The used code is replaced by a one-time token (only its hash is stored) that the last step needs.
// Shared by student and lecturer sign-up.

import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { PendingSignup } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, SIGNUP_CONFIRM_TTL_MS } from "@/services/auth/signup-otp/config";
import { claimSignupOtp } from "@/services/auth/signup-otp/claim-signup-otp";
import { hashOtp, otpMatches } from "@/services/auth/signup-otp/otp";

/** Marks a PendingSignup whose code was accepted. A code can never match a hash that starts with it. */
const VERIFIED = "verified:";
const BCRYPT_ROUNDS = 10;

/** People who came with Google or Microsoft, or who already have an account, choose no password. */
const choosesPassword = (pending: PendingSignup) => pending.authMethod === "credentials" && !pending.existingUserId;

/** Checks the code, then gives a token and what `readDetails` returns. If that fails, the same code works again. */
export async function verifyCode<T>(pendingId: string, code: string, readDetails: (pending: PendingSignup) => Promise<T>) {
  const { pending, release } = await claimSignupOtp(pendingId, code);
  try {
    const details = await readDetails(pending);
    const token = randomBytes(32).toString("base64url");
    await prisma.pendingSignup.update({ where: { id: pending.id }, data: { otpHash: VERIFIED + hashOtp(token, pending.email), otpExpiresAt: new Date(Date.now() + SIGNUP_CONFIRM_TTL_MS) } });
    return { token, needsPassword: choosesPassword(pending), details };
  } catch (error) {
    await release().catch(() => {});
    throw error;
  }
}

export interface CompleteSignupInput { pendingId?: unknown; token?: unknown; password?: unknown }

/**
 * Checks the token and the password, then claims the sign-up so two submits can't both succeed. The caller creates the
 * account, and calls `release()` if that fails so the person can simply retry.
 */
export async function claimVerifiedSignup(input: CompleteSignupInput) {
  const pending = await prisma.pendingSignup.findUnique({ where: { id: String(input.pendingId ?? "") } });
  const verified = pending?.otpHash.startsWith(VERIFIED) && otpMatches(String(input.token ?? ""), pending.email, pending.otpHash.slice(VERIFIED.length));
  if (!pending || !verified || pending.otpExpiresAt.getTime() < Date.now()) throw badRequest("Your sign-up has expired. Please start again.");

  let passwordHash = ""; // OAuth accounts have no password.
  if (choosesPassword(pending)) {
    const password = typeof input.password === "string" ? input.password : "";
    if (password.length < MIN_PASSWORD_LENGTH) throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password.length > MAX_PASSWORD_LENGTH) throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);
    passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  const marker = `used:${randomUUID()}`;
  const claimed = await prisma.pendingSignup.updateMany({ where: { id: pending.id, otpHash: pending.otpHash }, data: { otpHash: marker } });
  if (claimed.count !== 1) throw conflict("This sign-up was just completed. Please sign in.");
  const release = () => prisma.pendingSignup.updateMany({ where: { id: pending.id, otpHash: marker }, data: { otpHash: pending.otpHash } });
  return { pending, passwordHash, release };
}
