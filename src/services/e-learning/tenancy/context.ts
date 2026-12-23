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
import { scopeAcademicDatabase, verifiedAcademicSchool, type AcademicDatabase } from "./database";

export interface AcademicContext {
  userId: string;
  role: ElearningRole;
  institutionId: string;
  /** Every read and write through this is bound to the user's school. */
  db: AcademicDatabase;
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
