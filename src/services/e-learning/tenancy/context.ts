// src/services/e-learning/tenancy/context.ts
//
// requireAcademicContext(): who is asking and which school they belong to, for one E-Learning request
// (phase 2 step 5). The school comes from the signed-in user's membership in the database, never from the
// browser. One Core query and one E-Learning query, wrapped in React cache() so a layout and its page share
// them; route handlers resolve it once and pass `ctx` to services, which never look it up again.
//
//   const ctx = await requireAcademicContext(["dapu"]);
//   await createSession(ctx, name);           // services read and write through ctx.db

import { academicRoleForPath } from "@/config/dashboard.config";
import { cache } from "react";
import { academicRequestSession } from "./session";
import { forbidden, unauthorized } from "@/lib/service-error";
import type { ElearningRole } from "@/services/e-learning/shared/roles";
import { verifiedMemberships } from "@/lib/database/elearning";
import { scopeAcademicDatabase, verifiedAcademicSchool, type AcademicDatabase, type AcademicTransaction } from "./database";
import { headers, cookies } from "next/headers";
import { delegatedDapuAccess } from "@/services/institutions/dapu-delegations";
import { assertDapuCapability, DAPU_WORKSPACE_COOKIE, REQUEST_PATH_HEADER, REQUEST_METHOD_HEADER, type DapuCapability } from "@/lib/academic/dapu-capabilities";

/** One school and its client: what a service needs to read and write that school's records. */
export interface AcademicScope {
  institutionId: string;
  /** Every read and write through this is bound to the school. */
  db: AcademicDatabase;
}

/** A school-scoped transaction for helpers that must share an existing mutation boundary. */
export interface AcademicTransactionScope { institutionId: string; db: AcademicTransaction }

export interface AcademicContext extends AcademicScope {
  userId: string;
  role: ElearningRole;
  actualRole?: ElearningRole;
  delegated?: boolean;
  capabilities?: readonly DapuCapability[];
}

const resolveAcademicContext = cache(async (): Promise<AcademicContext> => {
  const session = await academicRequestSession();
  if (!session?.user?.id) throw unauthorized();
  const { institutionId, role } = await verifiedAcademicSchool(session.user.id, session.user.role);
  let dapuWorkspace = false;
  try {
    const path = (await headers()).get(REQUEST_PATH_HEADER) ?? "";
    const requestedRole=academicRoleForPath(path);
    dapuWorkspace = requestedRole === "dapu" || (!requestedRole && path.startsWith("/api/e-learning/") && (await cookies()).get(DAPU_WORKSPACE_COOKIE)?.value === "1");
  } catch { /* Non-request service contexts retain the actual academic role. */ }
  if (role !== "dapu" && dapuWorkspace) {
    const grant = await delegatedDapuAccess(session.user.id, institutionId);
    if (!grant) throw forbidden("Your DAPU workspace access is unavailable or was revoked.");
    return { userId: session.user.id, role: "dapu", actualRole: role, delegated: true, capabilities: grant.capabilities, institutionId, db: scopeAcademicDatabase(institutionId) };
  }
  return { userId: session.user.id, role, actualRole: role, institutionId, db: scopeAcademicDatabase(institutionId) };
});

/** The signed-in user's academic context; `allowed` limits it to some roles. */
export async function requireAcademicContext(allowed?: readonly ElearningRole[], capability?: DapuCapability): Promise<AcademicContext> {
  const ctx = await resolveAcademicContext();
  if (allowed && !allowed.includes(ctx.role)) throw forbidden("You don't have access to this.");
  if (ctx.delegated) {
    let method = "GET", path = "";
    try { const request = await headers(); method = request.get(REQUEST_METHOD_HEADER) ?? "GET"; path = request.get(REQUEST_PATH_HEADER) ?? ""; } catch { /* Unit/service context. */ }
    // Every existing DAPU mutation is owner-only unless that action explicitly
    // names its capability. This also blocks replaying a sensitive Server Action
    // through an otherwise editable page's POST endpoint.
    assertDapuCapability(ctx, capability ?? (path.includes("/teams") ? "MANAGE_TEAMS" : !["GET", "HEAD"].includes(method) ? "MANAGE_CONFIGURATION" : "VIEW"));
  }
  return ctx;
}

/**
 * For Productivity only (its timetable), which isn't an E-Learning request and also runs for assistant tool calls:
 * the user's school, from their verified membership, and its client; null without one, so the caller shows
 * nothing rather than everything. E-Learning code uses requireAcademicContext(); write-sources.test.ts checks that.
 */
export async function academicScopeForUser(userId: string): Promise<AcademicScope | null> {
  const institutionId = (await verifiedMemberships([userId])).get(userId);
  return institutionId ? { institutionId, db: scopeAcademicDatabase(institutionId) } : null;
}
