// Super admin accounts (todo/roles-and-onboarding.md, phase 1).
//
// createSuperAdmin, enableSuperAdmin and the conversion back the commands in scripts/admin/
// (`npm run admin:create-super-admin`, `admin:enable-super-admin`, `admin:convert-platform-admins`).
//
// Disabling a super admin: a disabled account
// can't sign in and its current sessions stop working (src/auth.ts re-reads disabledAt
// on every session read; requireSuperAdmin() checks it on every request).
//
// Nobody can disable themselves or the last active super admin. Two admins disabling
// each other at the same moment can't both succeed: the transaction locks every active
// super admin row first, so the second one sees the first one's change.
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { isValidEmail, normalizeEmail } from "@/lib/account-domains";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/services/auth/signup-otp/config";

// Audit records written by a command have no signed-in actor.
const CREATE_COMMAND = "command:admin:create-super-admin";
const CONVERT_COMMAND = "command:admin:convert-platform-admins";
const ENABLE_COMMAND = "command:admin:enable-super-admin";
const BCRYPT_ROUNDS = 10;

export async function disableSuperAdmin(targetUserId: string, actorId: string, now = new Date()): Promise<void> {
  if (targetUserId === actorId) throw badRequest("You can't disable your own account. Ask another super admin.");
  await prisma.$transaction(async (tx) => {
    const active = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "User" WHERE "role" = 'super_admin' AND "disabledAt" IS NULL ORDER BY "id" FOR UPDATE`;
    const activeIds = new Set(active.map(row => row.id));
    if (!activeIds.has(actorId)) throw conflict("Your account is no longer an active super admin.");
    const target = await tx.user.findUnique({ where: { id: targetUserId }, select: { id: true, email: true, role: true, disabledAt: true } });
    if (!target) throw notFound("User not found.");
    if (target.role !== "super_admin") throw conflict("Only super admin accounts can be disabled here.");
    if (target.disabledAt || !activeIds.has(target.id)) throw conflict("This account is already disabled.");
    if (activeIds.size <= 1) throw conflict("You can't disable the last active super admin.");
    // isAdmin is the legacy mirror of super_admin: clear it too, so an older release can't use this account either.
    // sessionsRevokedAt is never cleared, so sessions from before this stay refused even after an enable.
    await tx.user.update({ where: { id: target.id }, data: { disabledAt: now, isAdmin: false, sessionsRevokedAt: now } });
    await recordAudit(tx, {
      actorId, actorRole: "super_admin", action: "SUPER_ADMIN_DISABLED", targetType: "user", targetId: target.id,
      message: `Disabled the super admin account ${target.email}.`,
      before: { role: "super_admin", disabledAt: null }, after: { role: "super_admin", disabledAt: now.toISOString() },
    });
  });
}

export interface NewSuperAdmin { email: string; firstName: string; lastName: string; password: string }

// Creates a super admin: role super_admin, no institution, and the legacy isAdmin mirror.
// Refuses an email that already has an account; it never changes an existing one.
export async function createSuperAdmin(input: NewSuperAdmin): Promise<{ id: string; email: string }> {
  const email = normalizeEmail(input.email);
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  if (!isValidEmail(email)) throw badRequest("Enter a full email address, for example ops@akadverse.org.");
  if (!firstName || !lastName) throw badRequest("Enter a first and last name, for example --first Ada --last Obi.");
  if (input.password.length < MIN_PASSWORD_LENGTH) throw badRequest(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`);
  if (Buffer.byteLength(input.password) > MAX_PASSWORD_LENGTH) throw badRequest(`Use a password of at most ${MAX_PASSWORD_LENGTH} characters.`);
  const password = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  try {
    return await prisma.$transaction(async (tx) => {
      if (await tx.user.findUnique({ where: { email }, select: { id: true } })) throw conflict("An account with that email already exists. Use a different email: a super admin is always a separate account.");
      const user = await tx.user.create({ data: { email, firstName, lastName, password, role: "super_admin", isAdmin: true }, select: { id: true, email: true } });
      await recordAudit(tx, { actorId: CREATE_COMMAND, action: "SUPER_ADMIN_CREATED", targetType: "user", targetId: user.id, message: `Created the super admin account ${email}.`, before: { exists: false }, after: { role: "super_admin", institution: null } });
      return user;
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw conflict("An account with that email already exists. Use a different email: a super admin is always a separate account.");
    throw error;
  }
}

// Undoes disableSuperAdmin: the account can sign in again (its old sessions ended when it
// was disabled). Only a disabled super admin can be enabled; nothing else is changed.
export async function enableSuperAdmin(rawEmail: string): Promise<{ id: string; email: string }> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) throw badRequest("Enter the account's full email address, for example ops@akadverse.org.");
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { email }, select: { id: true, email: true, role: true, disabledAt: true } });
    if (!user) throw notFound("No account has that email. Check the address, or create one with npm run admin:create-super-admin.");
    if (user.role !== "super_admin") throw conflict("That account isn't a super admin. This command only enables disabled super admin accounts.");
    if (!user.disabledAt) throw conflict("That super admin account isn't disabled, so there is nothing to undo.");
    // Conditional, so two runs at once can't both enable it and write two records.
    const changed = await tx.user.updateMany({ where: { id: user.id, role: "super_admin", disabledAt: { not: null } }, data: { disabledAt: null, isAdmin: true } });
    if (changed.count !== 1) throw conflict("That super admin account isn't disabled, so there is nothing to undo.");
    await recordAudit(tx, {
      actorId: ENABLE_COMMAND, action: "SUPER_ADMIN_ENABLED", targetType: "user", targetId: user.id,
      message: `Enabled the super admin account ${user.email}.`,
      before: { role: "super_admin", disabledAt: user.disabledAt.toISOString() }, after: { role: "super_admin", disabledAt: null },
    });
    return { id: user.id, email: user.email };
  });
}

export interface PlatformAdminPlan {
  // isAdmin accounts with no institution: they become super_admin.
  convert: { id: string; email: string; role: Role; hasPassword: boolean }[];
  // isAdmin accounts that belong to an institution: nothing changes while any remain.
  blocked: { id: string; email: string; role: Role; institution: string }[];
  // super_admin accounts missing the legacy isAdmin mirror: it is set.
  mirror: { id: string; email: string }[];
}

export async function planPlatformAdminConversion(): Promise<PlatformAdminPlan> {
  const legacy = await prisma.user.findMany({
    where: { isAdmin: true, role: { not: "super_admin" } },
    select: { id: true, email: true, role: true, password: true, institutionMembership: { select: { institution: { select: { name: true } } } } },
    orderBy: { email: "asc" },
  });
  const mirror = await prisma.user.findMany({ where: { role: "super_admin", isAdmin: false, disabledAt: null }, select: { id: true, email: true }, orderBy: { email: "asc" } });
  return {
    convert: legacy.filter(u => !u.institutionMembership).map(u => ({ id: u.id, email: u.email, role: u.role, hasPassword: Boolean(u.password) })),
    blocked: legacy.filter(u => u.institutionMembership).map(u => ({ id: u.id, email: u.email, role: u.role, institution: u.institutionMembership!.institution.name })),
    mirror,
  };
}

// Applies the plan in one transaction. Re-checks every account inside it, so an account
// that changed after the preview is left alone. Refuses while any blocked account remains.
export async function applyPlatformAdminConversion(): Promise<{ converted: number; mirrored: number }> {
  return prisma.$transaction(async (tx) => {
    const blocked = await tx.user.count({ where: { isAdmin: true, role: { not: "super_admin" }, institutionMembership: { isNot: null } } });
    if (blocked > 0) throw conflict(`${blocked} admin account(s) belong to an institution. Give each person a separate super admin account first; nothing was changed.`);
    const convert = await tx.user.findMany({ where: { isAdmin: true, role: { not: "super_admin" }, institutionMembership: { is: null } }, select: { id: true, email: true, role: true } });
    let converted = 0;
    for (const user of convert) {
      const changed = await tx.user.updateMany({ where: { id: user.id, isAdmin: true, role: user.role }, data: { role: "super_admin" } });
      if (changed.count !== 1) continue;
      converted += 1;
      await recordAudit(tx, { actorId: CONVERT_COMMAND, action: "PLATFORM_ADMIN_CONVERTED", targetType: "user", targetId: user.id, message: `Converted ${user.email} to super_admin.`, before: { role: user.role, isAdmin: true }, after: { role: "super_admin", isAdmin: true } });
    }
    const mirror = await tx.user.updateMany({ where: { role: "super_admin", isAdmin: false, disabledAt: null }, data: { isAdmin: true } });
    return { converted, mirrored: mirror.count };
  });
}
