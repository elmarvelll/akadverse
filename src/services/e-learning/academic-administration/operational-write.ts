import type { AcademicScope } from "../tenancy/context";
import type { AcademicTransaction } from "../tenancy/database";
import { withAcademicPeriod } from "./periods.service";
import { requireAcademicOperations } from "./readiness";
import { conflict } from "@/lib/service-error";
export async function operationalWrite<T>(scope: AcademicScope, sessionId: string, semesterId: string, work: (tx: AcademicTransaction) => Promise<T>) {
  return withAcademicPeriod(scope, async tx => {
    const r = await requireAcademicOperations({ ...scope, db: tx });
    if (r.activeSession?.id !== sessionId || r.semester?.id !== semesterId) throw conflict("This operation must use the institution's active session and semester.");
    return work(tx);
  });
}
