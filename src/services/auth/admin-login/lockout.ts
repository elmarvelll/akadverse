// Admin sign-in lock-out (todo/roles-and-onboarding.md, LOGIN): five wrong passwords
// within 15 minutes lock an admin account for 15 minutes, and no more than five
// passwords are ever compared per 15-minute window. Admins only for now.
// A completed password reset clears the lock (complete-password-reset.ts).
// Callers show the same "email and password don't match" error either way, so
// a lock never reveals whether an email has an account.
import { prisma } from "@/lib/database/prisma";

export const ADMIN_LOGIN_MAX_FAILURES = 5;
export const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const ADMIN_LOCK_MS = 15 * 60 * 1000;

// Counts one sign-in attempt BEFORE the password is compared, and says whether it may
// be compared at all. Each step is one conditional UPDATE, which Postgres re-checks
// against the row after waiting for any concurrent write to it, so however many
// guesses arrive at once, at most ADMIN_LOGIN_MAX_FAILURES are compared per window.
// A right password then clears the count (clearAdminLoginFailures).
export async function reserveAdminLoginAttempt(userId: string, now = new Date()): Promise<boolean> {
  const windowStart = new Date(now.getTime() - ADMIN_LOGIN_WINDOW_MS);
  const notLocked = { OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }] };
  // No window, or it has run out: this attempt is the first of a new one.
  const restarted = await prisma.user.updateMany({
    where: { id: userId, AND: [notLocked, { OR: [{ failedLoginWindowStart: null }, { failedLoginWindowStart: { lt: windowStart } }] }] },
    data: { failedLoginCount: 1, failedLoginWindowStart: now, lockedUntil: null },
  });
  if (restarted.count === 1) return true;
  // Inside the current window: allowed only while fewer than the limit were counted.
  const counted = await prisma.user.updateMany({
    where: { id: userId, ...notLocked, failedLoginWindowStart: { gte: windowStart }, failedLoginCount: { lt: ADMIN_LOGIN_MAX_FAILURES } },
    data: { failedLoginCount: { increment: 1 } },
  });
  return counted.count === 1;
}

// After a wrong password: once the limit is reached, lock for ADMIN_LOCK_MS and start
// counting afresh when the lock ends.
export async function lockIfLimitReached(userId: string, now = new Date()): Promise<{ locked: boolean }> {
  const locked = await prisma.user.updateMany({
    where: { id: userId, failedLoginCount: { gte: ADMIN_LOGIN_MAX_FAILURES } },
    data: { lockedUntil: new Date(now.getTime() + ADMIN_LOCK_MS), failedLoginCount: 0, failedLoginWindowStart: null },
  });
  return { locked: locked.count > 0 };
}

export const CLEARED_LOGIN_FAILURES = { failedLoginCount: 0, failedLoginWindowStart: null, lockedUntil: null } as const;

export async function clearAdminLoginFailures(userId: string): Promise<void> {
  await prisma.user.updateMany({ where: { id: userId }, data: CLEARED_LOGIN_FAILURES });
}
