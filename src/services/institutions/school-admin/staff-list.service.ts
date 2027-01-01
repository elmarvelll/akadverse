// The university's staff list as the institution admin sees it: everybody uploaded, and whether they have signed up.
import type { Prisma } from "@/generated/prisma-elearning";
import { prisma } from "@/lib/database/prisma";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { PEOPLE_PAGE_SIZE, type PeoplePage } from "./directory.service";

/** One page of the list, by name. `query` matches every word against the names, part of an email, or a whole staff ID. */
export async function listStaffRecords(admin: SchoolAdmin, input: { waiting: boolean; query?: string; page?: number }): Promise<PeoplePage> {
  const query = (input.query ?? "").trim().slice(0, 100);
  const contains = (word: string) => ({ contains: word, mode: "insensitive" as const });
  const staffId = cleanNumber(query);
  const where: Prisma.StaffRecordWhereInput = {
    ...(input.waiting ? { userId: null } : {}),
    ...(query ? { OR: [
      { AND: query.split(/\s+/).map((word) => ({ OR: [{ firstName: contains(word) }, { lastName: contains(word) }, { otherNames: contains(word) }, { email: contains(word) }] })) },
      ...(staffId ? [{ staffId }] : []),
    ] } : {}),
  };
  const total = await admin.db.staffRecord.count({ where });
  const pages = Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(input.page || 1)));
  const rows = await admin.db.staffRecord.findMany({
    where, orderBy: [{ firstName: "asc" }, { lastName: "asc" }, { id: "asc" }], skip: (page - 1) * PEOPLE_PAGE_SIZE, take: PEOPLE_PAGE_SIZE,
    include: { department: { select: { name: true } } },
  });
  const mine = { in: rows.flatMap((row) => row.userId ?? []) };
  const [users, hods, dapus] = await Promise.all([
    prisma.user.findMany({ where: { id: mine }, select: { id: true, email: true, institutionMembership: { select: { createdAt: true } } } }),
    admin.db.hodProfile.findMany({ where: { userId: mine }, select: { userId: true } }),
    admin.db.dapuProfile.findMany({ where: { userId: mine }, select: { userId: true } }),
  ]);
  const account = new Map(users.map((user) => [user.id, user])), hod = new Set(hods.map((row) => row.userId)), dapu = new Set(dapus.map((row) => row.userId));
  return {
    total, page, pages,
    people: rows.map((row) => {
      const user = row.userId ? account.get(row.userId) : undefined;
      return {
        id: row.id, name: [row.firstName, row.otherNames, row.lastName].filter(Boolean).join(" "), email: row.email ?? user?.email ?? null,
        role: row.userId && dapu.has(row.userId) ? "DAPU" as const : row.userId && hod.has(row.userId) ? "HOD" as const : "Lecturer" as const, joinedAt: user?.institutionMembership?.createdAt.toISOString() ?? null,
        department: row.department.name, programme: null, level: null, matricNumber: null, staffId: row.staffId, userId: user?.id ?? null, recordId: row.id,
      };
    }),
  };
}
