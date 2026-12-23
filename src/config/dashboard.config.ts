import type { Role } from "@prisma/client";

// Navigation only. Services still authorize against current database membership.
export const ROLE_HOME_PATHS: Record<Role, string> = {
  student: "/student/dashboard",
  faculty: "/faculty/dashboard",
  hod: "/hod/e-learning",
  dapu: "/dapu/e-learning",
};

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

export const ADMIN_DASHBOARD_PATH = "/super-admin/dashboard";

// A platform admin who belongs to no institution (e.g. admin@akadverse.org) is not a student or staff member, so they
// only use the admin area. An admin who IS an institution member (a student who was also made admin) keeps their own
// workspace. Navigation only: every admin API still rechecks the database flag with requireAdmin().
export function isPlatformOnlyAdmin(token: { isAdmin?: unknown; institutionId?: unknown } | null | undefined): boolean {
  return token?.isAdmin === true && !token.institutionId;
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

export function isAdminApiPath(pathname: string): boolean {
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/")
    || pathname === "/api/e-learning/admin" || pathname.startsWith("/api/e-learning/admin/")
    || pathname === "/api/marketplace/admin" || pathname.startsWith("/api/marketplace/admin/");
}
