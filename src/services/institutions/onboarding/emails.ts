// src/services/institutions/onboarding/emails.ts
//
// Onboarding emails. Codes and links go only into the body, never the subject (subjects are logged).
import { appUrl, escapeHtml } from "@/services/marketplace/notifications/email.service";
import { REQUEST_CODE_TTL_MS } from "@/services/institutions/onboarding/config";

const frame = (title: string, body: string) => `<!doctype html><html><body style="font-family:-apple-system,Helvetica,Arial,sans-serif;background:#f6f7f9;margin:0;padding:24px;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #eaeaea;">
    <h1 style="font-size:18px;margin:0 0 16px;">${title}</h1>${body}
  </div></body></html>`;

export function requestCodeEmail(code: string) {
  return {
    subject: "Your AkadVerse verification code",
    html: frame("Confirm your email", `<p style="margin:0 0 16px;">Use this code to continue your university's request to join AkadVerse:</p>
      <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:0 0 16px;">${code}</p>
      <p style="margin:0;color:#555;font-size:14px;">It expires in ${Math.round(REQUEST_CODE_TTL_MS / 60000)} minutes. If you didn't ask for it, you can ignore this email.</p>`),
  };
}

export function requestReceivedEmail(university: string) {
  return {
    subject: "We received your request to join AkadVerse",
    html: frame("Request received", `<p style="margin:0 0 16px;">Thank you. We received the request for <strong>${escapeHtml(university)}</strong>.</p>
      <p style="margin:0;color:#555;font-size:14px;">Our team checks every request by hand, including a call to the number on your university's official website. We'll email you with the decision.</p>`),
  };
}

export function requestApprovedEmail(university: string, link: string) {
  return {
    subject: "Your university's AkadVerse account is ready",
    html: frame("Request approved", `<p style="margin:0 0 16px;"><strong>${escapeHtml(university)}</strong> has been approved. Set your password to start setting up your university:</p>
      <p style="margin:0 0 16px;"><a href="${escapeHtml(link)}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">Set your password</a></p>
      <p style="margin:0;color:#555;font-size:14px;">This link works once and expires in 48 hours. If it expires, reply to this email and we'll send a new one.</p>`),
  };
}

export function requestRejectedEmail(university: string, reason: string) {
  return {
    subject: "Your request to join AkadVerse needs changes",
    html: frame("Request not approved yet", `<p style="margin:0 0 16px;">We couldn't approve the request for <strong>${escapeHtml(university)}</strong> yet. The reason:</p>
      <blockquote style="margin:0 0 16px;padding:12px 16px;background:#f3f4f6;border-radius:8px;">${escapeHtml(reason)}</blockquote>
      <p style="margin:0 0 16px;">You can fix it and send the request again:</p>
      <p style="margin:0;"><a href="${escapeHtml(appUrl("/onboard"))}" style="color:#2563eb;">Open your request</a></p>`),
  };
}

export function adminInviteEmail(university: string, link: string) {
  return {
    subject: "You've been invited to manage your university on AkadVerse",
    html: frame("You're invited", `<p style="margin:0 0 16px;">You've been added as an institution admin for <strong>${escapeHtml(university)}</strong>. Set your password to sign in:</p>
      <p style="margin:0 0 16px;"><a href="${escapeHtml(link)}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">Set your password</a></p>
      <p style="margin:0;color:#555;font-size:14px;">This link works once and expires in 48 hours.</p>`),
  };
}

/** The decision on an email domain change. `reason` is set when it was rejected. */
export function domainChangeEmail(university: string, group: string, domain: string, reason: string | null) {
  const what = `<strong>${escapeHtml(university)}</strong>'s email domain for ${escapeHtml(group)} to <strong>${escapeHtml(domain)}</strong>`;
  return {
    subject: reason ? "Your email domain change wasn't approved" : "Your email domain change was approved",
    html: reason
      ? frame("Domain change not approved", `<p style="margin:0 0 16px;">We didn't change ${what}. The reason:</p>
      <blockquote style="margin:0 0 16px;padding:12px 16px;background:#f3f4f6;border-radius:8px;">${escapeHtml(reason)}</blockquote>
      <p style="margin:0;color:#555;font-size:14px;">The current domain is still in use.</p>`)
      : frame("Domain change approved", `<p style="margin:0 0 16px;">We changed ${what}.</p>
      <p style="margin:0;color:#555;font-size:14px;">New sign-ups use it from now on. Existing accounts keep working.</p>`),
  };
}
