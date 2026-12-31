import { forbidden } from "@/lib/service-error";
export const DAPU_CAPABILITIES = ["VIEW", "EDIT_OPERATIONS", "PUBLISH_OPERATIONS", "MANAGE_CONFIGURATION", "MANAGE_SEMESTERS", "MANAGE_TEAMS"] as const;
export type DapuCapability = typeof DAPU_CAPABILITIES[number];
export type DapuAuthority = { role: string; delegated?: boolean; capabilities?: readonly string[] };
export function assertDapuCapability(actor: DapuAuthority, capability: DapuCapability) {
  if (actor.role !== "dapu" || (actor.delegated && !actor.capabilities?.includes(capability))) throw forbidden("Your DAPU workspace permissions do not allow this action.");
}
export function delegationCapabilities(preset: string, publishing = false): DapuCapability[] {
  if (!["VIEW_ONLY", "OPERATOR"].includes(preset)) throw forbidden("Choose View-only or Secretary / Operator.");
  return ["VIEW", ...(preset === "OPERATOR" ? ["EDIT_OPERATIONS" as const] : []), ...(publishing && preset === "OPERATOR" ? ["PUBLISH_OPERATIONS" as const] : [])];
}
export const DAPU_WORKSPACE_COOKIE = "akadverse-dapu-workspace";
export const REQUEST_PATH_HEADER = "x-akadverse-request-path";
export const REQUEST_METHOD_HEADER = "x-akadverse-request-method";
export function delegatedRouteAllowed(path: string, method: string, capabilities: readonly string[]) {
  if (path.includes("/teams")) return false;
  if (["GET", "HEAD"].includes(method)) return capabilities.includes("VIEW");
  if (path === "/api/e-learning/dapu/workspace") return capabilities.includes("VIEW");
  return capabilities.includes("EDIT_OPERATIONS") && ["/calendar-timelines", "/timetables", "/api/e-learning/dapu/imports"].some(part => path.includes(part));
}
