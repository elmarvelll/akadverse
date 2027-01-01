// src/services/e-learning/shared/auth.ts
//
// Server-side authorization for the E-Learning system (AGENTS.md §34).
// Every protected E-Learning route/page/API must go through this — never
// trust a client-side role value, a URL segment, or a hidden nav item.
//
// Role itself comes from the Core database via the NextAuth session (see
// src/auth.ts's `jwt` callback) — the same `role` Marketplace uses, per
// AGENTS.md §5/§45 ("ONE AkadVerse identity"). This module only adds the
// E-Learning-specific piece: which of the four academic roles are part of the
// academic system, and profile-based scope checks (department, Level
// Adviser responsibility, etc.) that go beyond "what's your role".

import type { Session } from "next-auth";
import { academicRequestSession } from "../tenancy/session";
import type { Role } from "@prisma/client";
import { unauthorized, forbidden } from "@/lib/service-error";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { ensureStudentProfile } from "@/services/e-learning/student-management/student-records";

import { ELEARNING_ROLES, type ElearningRole } from "@/services/e-learning/shared/roles";
export { ELEARNING_ROLES, type ElearningRole };

export function isElearningRole(role: Role): role is ElearningRole {
  return (ELEARNING_ROLES as readonly string[]).includes(role);
}

// Requires a supported academic role and current institutional membership.
export async function requireElearningSession(): Promise<Session> {
  const session = await academicRequestSession();
  if (!session?.user?.id) throw unauthorized();
  if (!isElearningRole(session.user.role)) {
    throw forbidden("This account doesn't have E-Learning access.");
  }
  const ctx = await requireAcademicContext();
  return ctx.delegated ? { ...session, user: { ...session.user, role: ctx.role } } : session;
}

// Confirms the signed-in user's role is one of `allowed`. Use this on top
// of (or via) requireElearningSession for anything role-specific — e.g. a
// HOD-only approvals endpoint, a DAPU-only timeframe editor.
export async function requireElearningRole(allowed: readonly ElearningRole[]): Promise<Session> {
  const session = await requireElearningSession();
  const ctx = await requireAcademicContext(allowed);
  if (!allowed.includes(ctx.role)) {
    throw forbidden("You don't have access to this.");
  }
  return session;
}

// ---------------------------------------------------------------------------
// Scope checks
//
// Role alone isn't always enough (AGENTS.md §34) — a HOD can only manage
// their own department, a Level Adviser only their own level/department.
// These resolve the caller's E-Learning profile so route handlers can
// compare it against the resource being accessed instead of trusting a
// department/level value the client sent.
// ---------------------------------------------------------------------------

// The signed-in user's school, from their verified, active membership in the database. Records
// with no parent to take a school from (a session, a course outside any department) get this.
export async function requireAcademicSchool(session: Session): Promise<string> {
  void session; // The request's own session; requireAcademicContext() reads it (and caches it for the request).
  return (await requireAcademicContext()).institutionId;
}

// Profiles are read through the request's school client (phase 2 step 8): a profile in another school isn't found.
async function schoolDb(session: Session) {
  const ctx = await requireAcademicContext();
  if (ctx.userId !== session.user.id) throw forbidden("Your session changed. Please sign in again.");
  return ctx.db;
}

export async function requireStudentProfile(session: Session) {
  const profile = await ensureStudentProfile(await schoolDb(session), session.user.id);
  if (!profile) throw forbidden("No student profile found for this account.");
  return profile;
}

export async function requireFacultyProfile(session: Session) {
  const profile = await (await schoolDb(session)).facultyProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) throw forbidden("No faculty profile found for this account.");
  return profile;
}

export async function requireHodProfile(session: Session) {
  const profile = await (await schoolDb(session)).hodProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) throw forbidden("No HOD profile found for this account.");
  return profile;
}

export async function requireDapuProfile(session: Session) {
  const profile = await (await schoolDb(session)).dapuProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) throw forbidden("No DAPU profile found for this account.");
  return profile;
}

// A faculty member only gets Level Adviser scope when their profile
// actually says so (AGENTS.md §20) — never inferred from role or the URL.
export async function requireLevelAdviserProfile(session: Session) {
  const profile = await requireFacultyProfile(session);
  if (!profile.isLevelAdviser) {
    throw forbidden("You're not assigned as a Level Adviser.");
  }
  return profile;
}
