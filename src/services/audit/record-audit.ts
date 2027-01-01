// The audit log (todo/roles-and-onboarding.md, OTHER RULES): every admin, DAPU and HOD
// decision records who, what, before, after, when and which institution.
//
// Always pass the transaction that makes the change, so the change and its record
// are saved together or not at all. Never call this after the change has committed.
import type { Prisma, Role } from "@prisma/client";

export interface AuditEntry {
  actorId: string;
  actorRole?: Role | null;
  institutionId?: string | null;
  action: string;
  targetType: string;
  targetId: string;
  message?: string;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
}

export async function recordAudit(tx: Prisma.TransactionClient, entry: AuditEntry): Promise<void> {
  await tx.adminActionLog.create({
    data: {
      adminId: entry.actorId,
      actorRole: entry.actorRole ?? null,
      institutionId: entry.institutionId ?? null,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      message: entry.message,
      before: entry.before,
      after: entry.after,
    },
  });
}
