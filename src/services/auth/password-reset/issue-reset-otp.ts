// src/services/auth/password-reset/issue-reset-otp.ts
//
// Step 1 of "forgot password" (and its resend): email a 6-digit code to the account's address, using the sign-up code
// system (services/auth/signup-otp: same generator, keyed hash, 5 minute expiry, 5 tries, 60 second cooldown).
//
// The caller must not learn whether an email has an account, so one without an account takes the same path: it gets a row
// too, with a hash no code can match, and the same answers, cooldown and "tries left". Only the email is skipped.

import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { isValidEmail, normalizeEmail } from "@/lib/account-domains";
import { badRequest, notFound, tooManyRequests } from "@/lib/service-error";
import { MAX_NEW_SIGNUPS_PER_WINDOW, NEW_SIGNUP_WINDOW_MS, PENDING_SIGNUP_RETENTION_MS, SIGNUP_OTP_RESEND_COOLDOWN_MS, SIGNUP_OTP_TTL_MS } from "@/services/auth/signup-otp/config";
import { generateOtp, hashOtp } from "@/services/auth/signup-otp/otp";
import type { OtpSender } from "@/services/auth/signup-otp/send-otp-email";
import { sendResetOtpEmail } from "@/services/auth/password-reset/send-reset-email";

// A new code resets the tries, so without this someone could guess 5 codes a minute all day. 10 codes = 50 guesses a day.
export const MAX_RESET_CODES_PER_DAY = 10;

// What the stored hash is bound to: a sign-up code for the same address can never be used as a reset code, or vice versa.
export const resetOtpScope = (email: string) => `password-reset:${email}`;

const cooldownError = (waitMs: number) => tooManyRequests(`Please wait ${Math.max(1, Math.ceil(waitMs / 1000))} seconds before requesting another code.`);

function newCode(email: string, userId: string | null) {
  const code = generateOtp();
  const now = Date.now();
  return {
    code,
    data: {
      userId,
      otpHash: userId ? hashOtp(code, resetOtpScope(email)) : randomBytes(32).toString("hex"),
      otpExpiresAt: new Date(now + SIGNUP_OTP_TTL_MS),
      otpAttempts: 0,
      otpLastSentAt: new Date(now),
    },
  };
}

const answer = (resetId: string) => ({
  resetId,
  expiresInSeconds: Math.round(SIGNUP_OTP_TTL_MS / 1000),
  resendAfterSeconds: Math.round(SIGNUP_OTP_RESEND_COOLDOWN_MS / 1000),
});

type ResetRow = NonNullable<Awaited<ReturnType<typeof prisma.passwordReset.findUnique>>>;

async function reissue(row: ResetRow, send: OtpSender) {
  const wait = row.otpLastSentAt.getTime() + SIGNUP_OTP_RESEND_COOLDOWN_MS - Date.now();
  if (wait > 0) throw cooldownError(wait);
  if (row.codesIssued >= MAX_RESET_CODES_PER_DAY) throw tooManyRequests("Too many reset requests for this email today. Please try again tomorrow.");

  const user = await prisma.user.findUnique({ where: { email: row.email }, select: { id: true } });
  const { code, data } = newCode(row.email, user?.id ?? null);
  // Conditional on the row being as we read it, so simultaneous requests can't each get a code past the cooldown.
  const updated = await prisma.passwordReset.updateMany({
    where: { id: row.id, otpLastSentAt: row.otpLastSentAt, codesIssued: row.codesIssued },
    data: { ...data, codesIssued: { increment: 1 } },
  });
  if (updated.count !== 1) throw cooldownError(SIGNUP_OTP_RESEND_COOLDOWN_MS);
  if (user) await send(row.email, code);
  return answer(row.id);
}

export async function startPasswordReset(input: unknown, send: OtpSender = sendResetOtpEmail) {
  const email = normalizeEmail(String(input ?? ""));
  if (!isValidEmail(email)) throw badRequest("Enter the full email address you signed up with.");

  await prisma.passwordReset.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - PENDING_SIGNUP_RETENTION_MS) } } });
  const existing = await prisma.passwordReset.findUnique({ where: { email } });
  if (existing) return reissue(existing, send);

  // Same site-wide circuit breaker as sign-up: this endpoint is public and every request can send an email.
  const recent = await prisma.passwordReset.count({ where: { createdAt: { gte: new Date(Date.now() - NEW_SIGNUP_WINDOW_MS) } } });
  if (recent >= MAX_NEW_SIGNUPS_PER_WINDOW) throw tooManyRequests("Password reset is very busy right now. Please try again in a few minutes.");

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  const { code, data } = newCode(email, user?.id ?? null);
  let id: string;
  try {
    ({ id } = await prisma.passwordReset.create({ data: { email, ...data }, select: { id: true } }));
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw cooldownError(SIGNUP_OTP_RESEND_COOLDOWN_MS); // a simultaneous request got there first
    throw e;
  }
  if (user) await send(email, code);
  return answer(id);
}

export async function resendPasswordReset(resetId: unknown, send: OtpSender = sendResetOtpEmail) {
  const row = await prisma.passwordReset.findUnique({ where: { id: String(resetId ?? "") } });
  if (!row) throw notFound("That reset has expired. Please start again.");
  return reissue(row, send);
}
