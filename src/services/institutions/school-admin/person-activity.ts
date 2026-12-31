// What one person on the student or staff list did, and what others did about them, a page at a time, newest first.
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { AUDIT_ROW, inPlainWords } from "./audit-log.service";

export const ACTIVITY_PAGE_SIZE = 20;
export interface ActivityItem { id: string; kind: "sign-in" | "account" | "registration" | "material" | "change"; at: string; what: string; detail: string | null; who: string }
export interface ActivityPage { total: number; page: number; pages: number; items: ActivityItem[] }

/** `items` are the ones already known, which are few; sign-ins and recorded changes (`logs`) are read only as far as the page needs. */
export async function activityPage(admin: SchoolAdmin, { userId, name, items, logs, wanted }: { userId: string | null; name: string; items: ActivityItem[]; logs: Prisma.AdminActionLogWhereInput; wanted: number }): Promise<ActivityPage> {
  const where = { ...logs, institutionId: admin.institutionId };
  const [signIns, changes] = await Promise.all([userId ? prisma.signIn.count({ where: { userId } }) : 0, prisma.adminActionLog.count({ where })]);
  const total = items.length + signIns + changes;
  const pages = Math.max(1, Math.ceil(total / ACTIVITY_PAGE_SIZE)), page = Math.min(pages, Math.max(1, Math.trunc(wanted || 1))), take = page * ACTIVITY_PAGE_SIZE;
  // Everything this page could hold from each place, put in one order.
  const newest = { orderBy: [{ createdAt: "desc" as const }, { id: "desc" as const }], take };
  const [visits, rows] = await Promise.all([
    userId ? prisma.signIn.findMany({ where: { userId }, ...newest }) : [],
    prisma.adminActionLog.findMany({ where, ...newest, select: AUDIT_ROW }),
  ]);
  const all: ActivityItem[] = [...items,
    ...visits.map((row) => ({ id: row.id, kind: "sign-in" as const, at: row.createdAt.toISOString(), what: "Signed in", detail: row.method === "password" ? "With their password" : `With ${row.method}`, who: name })),
    ...(await inPlainWords(admin, rows)).map(({ id, at, what, detail, who }) => ({ id, kind: "change" as const, at, what, detail, who }))];
  all.sort((a, b) => b.at.localeCompare(a.at));
  return { total, page, pages, items: all.slice(take - ACTIVITY_PAGE_SIZE, take) };
}
