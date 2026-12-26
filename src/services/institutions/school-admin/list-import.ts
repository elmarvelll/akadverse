// What the student and staff list uploads share: the shape of a preview, and carrying corrected names to accounts.
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import type { CsvError } from "./csv";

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
