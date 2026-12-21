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

export function isAdminWorkspacePath(pathname: string): boolean {
  return pathname === "/super-admin" || pathname.startsWith("/super-admin/");
}

export function isAdminApiPath(pathname: string): boolean {
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/")
    || pathname === "/api/e-learning/admin" || pathname.startsWith("/api/e-learning/admin/")
    || pathname === "/api/marketplace/admin" || pathname.startsWith("/api/marketplace/admin/");
}
