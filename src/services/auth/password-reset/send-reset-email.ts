// src/services/auth/password-reset/send-reset-email.ts
//
// Emails the password reset code, the same way and with the same rules as the sign-up code
// (src/services/auth/signup-otp/send-otp-email.ts): the code is only ever in the BODY, because sendEmail() logs subjects.

import { sendEmail } from "@/services/marketplace/notifications/email.service";
import { SIGNUP_OTP_TTL_MS } from "@/services/auth/signup-otp/config";
import type { OtpSender } from "@/services/auth/signup-otp/send-otp-email";

export const sendResetOtpEmail: OtpSender = async (to, code) => {
  const minutes = Math.round(SIGNUP_OTP_TTL_MS / 60000);
  await sendEmail({
    to,
    subject: "Reset your AkadVerse password",
    type: "password_reset_otp",
    html: `<!doctype html><html><body style="font-family:-apple-system,Helvetica,Arial,sans-serif;background:#f6f7f9;margin:0;padding:24px;">
      <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #eaeaea;">
        <h1 style="font-size:18px;margin:0 0 16px;">Reset your password</h1>
        <p style="margin:0 0 16px;">Use this code to choose a new password for your AkadVerse account:</p>
        <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:0 0 16px;">${code}</p>
        <p style="margin:0;color:#555;font-size:14px;">It expires in ${minutes} minutes. If you didn't request it, ignore this email and don't share the code: your password stays the same.</p>
      </div></body></html>`,
  });
  if (process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY) {
    console.warn(`[dev] password reset code for ${to}: ${code}`);
  }
};
