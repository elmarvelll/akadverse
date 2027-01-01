// src/services/institutions/onboarding/account-links.ts
//
// One-time account links: "set your password" for a new institution admin, and admin invites (phase 4). The token
// goes only into the email; the database keeps its SHA-256. A link works once, expires after 48 hours, and issuing
// a new one for the same purpose retires the old ones (admins can resend).

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import { appUrl } from "@/services/marketplace/notifications/email.service";
import { ACCOUNT_LINK_TTL_MS } from "@/services/institutions/onboarding/config";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/services/auth/signup-otp/config";

export type AccountLinkPurpose = "set-password" | "invite";
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function issueAccountLink(tx: Prisma.TransactionClient, userId: string, purpose: AccountLinkPurpose, createdById: string | null) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  // Earlier unused links expire now (usedAt stays empty, so "used" always means someone set a password with it).
  await tx.accountLinkToken.updateMany({ where: { userId, purpose, usedAt: null, expiresAt: { gt: now } }, data: { expiresAt: now } });
  await tx.accountLinkToken.create({ data: { userId, purpose, tokenHash: hashToken(token), expiresAt: new Date(now.getTime() + ACCOUNT_LINK_TTL_MS), createdById } });
  return { token, url: appUrl(`/set-password?token=${encodeURIComponent(token)}`) };
}

/** True once the user has set a password with any of their links (an accepted invite). */
export async function hasUsedAccountLink(tx: Pick<Prisma.TransactionClient, "accountLinkToken">, userId: string) {
  return (await tx.accountLinkToken.count({ where: { userId, usedAt: { not: null } } })) > 0;
}

/** A password nobody knows, for accounts that must set theirs through a link. */
export async function unusablePassword() {
  return bcrypt.hash(randomBytes(32).toString("hex"), 10);
}

export function validNewPassword(password: unknown): string {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw badRequest(`Choose a password of ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`);
  }
  return password;
}

const INVALID = "This link is invalid or has expired. Ask your administrator to send a new one.";

/** What the set-password page shows before anything is changed. */
export async function inspectAccountLink(token: unknown) {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) throw badRequest(INVALID);
  const row = await prisma.accountLinkToken.findUnique({ where: { tokenHash: hashToken(token) }, select: { usedAt: true, expiresAt: true, user: { select: { email: true, firstName: true, disabledAt: true } } } });
  if (!row || row.usedAt || row.expiresAt <= new Date() || row.user.disabledAt) throw badRequest(INVALID);
  return { email: row.user.email, firstName: row.user.firstName };
}

/** Uses the link once: sets the password and signs out any older session. */
export async function consumeAccountLink(token: unknown, password: unknown) {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) throw badRequest(INVALID);
  const chosen = validNewPassword(password);
  const passwordHash = await bcrypt.hash(chosen, 10);
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    // Claiming the row first means two submissions of the same link can't both succeed.
    const row = await tx.accountLinkToken.findUnique({ where: { tokenHash: hashToken(token) }, select: { id: true, userId: true, purpose: true } });
    if (!row) throw badRequest(INVALID);
    const claimed = await tx.accountLinkToken.updateMany({ where: { id: row.id, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
    if (claimed.count !== 1) throw badRequest(INVALID);
    const user = await tx.user.findUnique({ where: { id: row.userId }, select: { disabledAt: true, email: true } });
    if (!user || user.disabledAt) throw badRequest(INVALID);
    await tx.user.update({ where: { id: row.userId }, data: { password: passwordHash, failedLoginCount: 0, lockedUntil: null, sessionsRevokedAt: now } });
    return { email: user.email, purpose: row.purpose };
  });
}
