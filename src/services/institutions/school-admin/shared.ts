// Shared helpers for the institution admin area (roles plan, phase 4).
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import { recordAudit, type AuditEntry } from "@/services/audit/record-audit";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";

/**
 * Records an institution admin's decision. Academic records live in the E-Learning database, so for those the
 * audit row is written right after the change succeeds (the two databases can't share one transaction).
 * Core changes pass their own transaction to recordAudit instead.
 */
export function auditAcademicChange(admin: SchoolAdmin, entry: Omit<AuditEntry, "actorId" | "actorRole" | "institutionId">) {
  return recordAudit(prisma, { ...entry, actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId });
}

export const isUniqueViolation = (error: unknown) => (error as { code?: string } | null)?.code === "P2002";

/** A code such as CST or CSC-BSC: 2 to 20 letters, digits or dashes, saved in capitals. */
export function readCode(value: unknown, what: string, example: string) {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (!/^[A-Z0-9][A-Z0-9-]{1,19}$/.test(code)) throw badRequest(`Enter the ${what} code: 2 to 20 letters, digits or dashes, for example ${example}.`);
  return code;
}

export function readName(value: unknown, what: string, example: string) {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2 || name.length > 120) throw badRequest(`Enter the ${what} name (2 to 120 characters), for example ${example}.`);
  return name;
}

export const domainWithin = (domain: string, root: string) => domain === root || domain.endsWith(`.${root}`);
