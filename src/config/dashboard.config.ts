import type { Role } from "@prisma/client";

// Navigation only. Services still authorize against current database membership.
export const ROLE_HOME_PATHS: Record<Role, string> = {
  student: "/student/dashboard",
  faculty: "/faculty/dashboard",
  hod: "/hod/e-learning",
  dapu: "/dapu/e-learning",
  super_admin: "/super-admin/dashboard",
  institution_admin: "/institution-admin",
};

// Admin roles sign in with a password only and have shorter sessions (src/auth.ts).
export const ADMIN_ROLES: readonly Role[] = ["super_admin", "institution_admin"];
export const ADMIN_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function isAdminRole(role: unknown): boolean {
  return typeof role === "string" && (ADMIN_ROLES as readonly string[]).includes(role);
}

// An admin session needs the sign-in time this release records, and expires 12 hours after it.
// Sessions issued before (including old "super_admin" tokens from before 19 Dec 2026) must sign in again.
export function adminSessionIsCurrent(authAt: unknown, now = Date.now()): boolean {
  return typeof authAt === "number" && Number.isFinite(authAt) && authAt <= now && now - authAt < ADMIN_SESSION_MAX_AGE_MS;
}

export function dashboardForRole(role: unknown): string | undefined {
  if (typeof role !== "string" || !Object.prototype.hasOwnProperty.call(ROLE_HOME_PATHS, role)) {
    return undefined;
  }
  return ROLE_HOME_PATHS[role as Role];
}

export function academicRoleForPath(pathname: string): Role | undefined {
  const match = pathname.match(/^\/(student|faculty|hod|dapu)\/e-learning(?:\/|$)/)
    ?? pathname.match(/^\/(?:e-learning|api\/(?:e-learning|elearning))\/(student|faculty|hod|dapu)(?:\/|$)/);
  return match?.[1] as Role | undefined;
}

export function workspaceRoleForPath(pathname: string): Role | undefined {
  return pathname.match(/^\/(student|faculty|hod|dapu)(?:\/|$)/)?.[1] as Role | undefined;
}

// Pages that belong to a member's workspace (role dashboards, E-Learning, Productivity, Marketplace).
export function isMemberWorkspacePage(pathname: string): boolean {
  if (pathname.startsWith("/api/")) return false;
  return workspaceRoleForPath(pathname) !== undefined
    || academicRoleForPath(pathname) !== undefined
    || pathname === "/marketplace" || pathname.startsWith("/marketplace/");
}

export function isAdminWorkspacePath(pathname: string): boolean {
  return pathname === "/super-admin" || pathname.startsWith("/super-admin/");
}

export function isInstitutionAdminPath(pathname: string): boolean {
  return pathname === "/institution-admin" || pathname.startsWith("/institution-admin/")
    || pathname === "/api/institution-admin" || pathname.startsWith("/api/institution-admin/");
}

export function isAdminApiPath(pathname: string): boolean {
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/")
    || pathname === "/api/e-learning/admin" || pathname.startsWith("/api/e-learning/admin/")
    || pathname === "/api/marketplace/admin" || pathname.startsWith("/api/marketplace/admin/");
}
