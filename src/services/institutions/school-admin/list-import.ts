// What the student and staff list uploads share: the shape of a preview, and carrying corrected names to accounts.
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import { effectiveDomain } from "@/services/institutions/policy";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import type { CsvError } from "./csv";

/** The domain this school's students or lecturers have: new emails on the lists must be on it. */
export async function signupDomain(institutionId: string, role: "student" | "faculty") {
  return effectiveDomain(await prisma.institution.findUniqueOrThrow({ where: { id: institutionId }, select: { defaultDomain: true, roleDomains: { select: { role: true, customDomain: true } } } }), role);
}

/**
 * School emails that may stay although they aren't on `domain`: people already on this list, or already with an account
 * here, from before the university changed its domain. Only emails added from now on have to be on the new one.
 */
export async function emailsToKeep(admin: SchoolAdmin, role: "student" | "faculty", domain: string): Promise<ReadonlySet<string>> {
  const other = { not: { endsWith: `@${domain}` } }, onList = { where: { email: other }, select: { email: true } };
  const [listed, accounts] = await Promise.all([
    role === "student" ? admin.db.studentRecord.findMany(onList) : admin.db.staffRecord.findMany(onList),
    prisma.user.findMany({ where: { email: other, role: { in: role === "student" ? ["student"] : ["faculty", "hod", "dapu"] }, institutionMembership: { is: { institutionId: admin.institutionId } } }, select: { email: true } }),
  ]);
  return new Set([...listed, ...accounts].flatMap((row) => row.email ?? []));
}

const PREVIEW_ROWS = 100;
export type Change = "new" | "updated" | "unchanged";
export interface ListImportPlan {
  errors: CsvError[]; totals: Record<Change, number>;
  /** The first rows, with one cell per column of the preview; `more` is how many aren't shown. */
  rows: { line: number; cells: string[]; change: Change }[]; more: number;
}

export function csvText(input: Record<string, unknown>) {
  if (typeof input.csv !== "string" || !input.csv.trim()) throw badRequest("Choose a CSV file to upload. Download the template to start from.");
  return input.csv;
}
export const fixFirst = (errors: number) => badRequest(`The file has ${errors} error${errors === 1 ? "" : "s"}. Fix them and preview again.`);

export function describe<T extends { line: number; change: Change }>(steps: T[], errors: CsvError[], cells: (step: T) => string[]): ListImportPlan {
  const totals = { new: 0, updated: 0, unchanged: 0 };
  for (const step of steps) totals[step.change]++;
  return {
    errors: errors.sort((a, b) => a.line - b.line), totals, more: Math.max(0, steps.length - PREVIEW_ROWS),
    rows: steps.slice(0, PREVIEW_ROWS).map((step) => ({ line: step.line, change: step.change, cells: cells(step) })),
  };
}

/** Names on accounts are in the other database, so they follow once the list is saved. Only the ones that differ. */
export async function renameAccounts(steps: { userId: string | null; data: { firstName: string; lastName: string } }[]) {
  const signedUp = new Map(steps.flatMap(({ userId, data }) => userId ? [[userId, data] as const] : []));
  const users = await prisma.user.findMany({ where: { id: { in: [...signedUp.keys()] } }, select: { id: true, firstName: true, lastName: true } });
  for (const user of users) {
    const { firstName, lastName } = signedUp.get(user.id)!;
    if (user.firstName !== firstName || user.lastName !== lastName) await prisma.user.update({ where: { id: user.id }, data: { firstName, lastName } });
  }
}
