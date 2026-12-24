// Staff approval emails (roles plan, phase 5). Links only, never anything secret.
import { appUrl, escapeHtml } from "@/services/marketplace/notifications/email.service";

const frame = (title: string, body: string) => `<!doctype html><html><body style="font-family:-apple-system,Helvetica,Arial,sans-serif;background:#f6f7f9;margin:0;padding:24px;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #eaeaea;">
    <h1 style="font-size:18px;margin:0 0 16px;">${title}</h1>${body}
  </div></body></html>`;
const roleName = (role: string) => (role === "dapu" ? "DAPU" : "lecturer");

export function staffApprovedEmail(university: string, role: string) {
  return {
    subject: "Your AkadVerse staff account is approved",
    html: frame("You're approved", `<p style="margin:0 0 16px;">Your ${roleName(role)} account at <strong>${escapeHtml(university)}</strong> is approved. You can sign in now.</p>
      <p style="margin:0;"><a href="${escapeHtml(appUrl("/login"))}" style="color:#2563eb;">Sign in to AkadVerse</a></p>`),
  };
}

export function staffRejectedEmail(university: string, role: string, reason: string) {
  return {
    subject: "Your AkadVerse staff account wasn't approved",
    html: frame("Not approved", `<p style="margin:0 0 16px;">Your ${roleName(role)} account at <strong>${escapeHtml(university)}</strong> wasn't approved. The reason given:</p>
      <blockquote style="margin:0 0 16px;padding:12px 16px;background:#f6f7f9;border-radius:8px;">${escapeHtml(reason)}</blockquote>
      <p style="margin:0;color:#555;font-size:14px;">If you think this is a mistake, contact your university's ICT department.</p>`),
  };
}

export function staffWaitingEmail(university: string, applicant: string, role: string, where: string) {
  return {
    subject: "A staff sign-up is waiting for your approval",
    html: frame("Staff sign-up waiting", `<p style="margin:0 0 16px;"><strong>${escapeHtml(applicant)}</strong> signed up as ${roleName(role)} at ${escapeHtml(university)}. Please check and approve or reject it.</p>
      <p style="margin:0;"><a href="${escapeHtml(appUrl(where))}" style="color:#2563eb;">Open staff approvals</a></p>`),
  };
}
