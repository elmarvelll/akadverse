// src/services/marketplace/admin/shared/log-admin-action.ts
//
// Writes one AdminActionLog row (the audit log) for a Marketplace admin action that
// isn't scoped to a single Order (which already has OrderEvent for this). `action` is
// a free-text label for human review, not for driving business logic.
//
// Takes the transaction that makes the change, so the change and its audit record
// are saved together or not at all (todo/roles-and-onboarding.md, phase 1).

import type { Prisma } from "@prisma/client";
import { recordAudit } from "@/services/audit/record-audit";

export async function logAdminAction(tx: Prisma.TransactionClient, params: { adminId: string; action: string; targetType: string; targetId: string; message?: string }) {
  await recordAudit(tx, { actorId: params.adminId, actorRole: "super_admin", action: params.action, targetType: params.targetType, targetId: params.targetId, message: params.message });
}
