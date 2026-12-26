// src/services/e-learning/tenancy/context.ts
//
// requireAcademicContext(): who is asking and which school they belong to, for one E-Learning request
// (phase 2 step 5). The school comes from the signed-in user's membership in the database, never from the
// browser. One Core query and one E-Learning query, wrapped in React cache() so a layout and its page share
// them; route handlers resolve it once and pass `ctx` to services, which never look it up again.
//
//   const ctx = await requireAcademicContext(["dapu"]);
//   await createSession(ctx, name);           // services read and write through ctx.db

import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { forbidden, unauthorized } from "@/lib/service-error";
import type { ElearningRole } from "@/services/e-learning/shared/roles";
import { verifiedMemberships } from "@/lib/database/elearning";
import { scopeAcademicDatabase, verifiedAcademicSchool, type AcademicDatabase } from "./database";

/** One school and its client: what a service needs to read and write that school's records. */
export interface AcademicScope {
  institutionId: string;
  /** Every read and write through this is bound to the school. */
  db: AcademicDatabase;
}

export interface AcademicContext extends AcademicScope {
  userId: string;
  role: ElearningRole;
}

const resolveAcademicContext = cache(async (): Promise<AcademicContext> => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  const { institutionId, role } = await verifiedAcademicSchool(session.user.id, session.user.role);
  return { userId: session.user.id, role, institutionId, db: scopeAcademicDatabase(institutionId) };
});

/** The signed-in user's academic context; `allowed` limits it to some roles. */
export async function requireAcademicContext(allowed?: readonly ElearningRole[]): Promise<AcademicContext> {
  const ctx = await resolveAcademicContext();
  if (allowed && !allowed.includes(ctx.role)) throw forbidden("You don't have access to this.");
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
