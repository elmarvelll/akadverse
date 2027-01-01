// The university's student list as the institution admin sees it: everybody uploaded, and whether they have signed up.
import type { Prisma } from "@/generated/prisma-elearning";
import { prisma } from "@/lib/database/prisma";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { currentAcademicYear, levelInYear } from "@/services/e-learning/student-management/student-records";
import { PEOPLE_PAGE_SIZE, type PeoplePage } from "./directory.service";

/** One page of the list, by name. `query` matches every word against the names, or part of the email, or a whole reg or matric number. */
export async function listStudentRecords(admin: SchoolAdmin, input: { waiting: boolean; query?: string; page?: number }): Promise<PeoplePage> {
  const query = (input.query ?? "").trim().slice(0, 100);
  const contains = (word: string) => ({ contains: word, mode: "insensitive" as const });
  const number = cleanNumber(query);
  const where: Prisma.StudentRecordWhereInput = {
    ...(input.waiting ? { userId: null } : {}),
    ...(query ? { OR: [
      { AND: query.split(/\s+/).map((word) => ({ OR: [{ firstName: contains(word) }, { lastName: contains(word) }, { otherNames: contains(word) }] })) },
      { email: contains(query) },
      ...(number ? [{ regNumber: number }, { matricNumber: number }] : []),
    ] } : {}),
  };
  const [total, year] = await Promise.all([admin.db.studentRecord.count({ where }), currentAcademicYear(admin.db)]);
  const pages = Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(input.page || 1)));
  const rows = await admin.db.studentRecord.findMany({
    where, orderBy: [{ firstName: "asc" }, { lastName: "asc" }, { id: "asc" }], skip: (page - 1) * PEOPLE_PAGE_SIZE, take: PEOPLE_PAGE_SIZE,
    include: { programme: { select: { name: true, durationYears: true, department: { select: { name: true } } } } },
  });
  // Someone who signed up has the level on their account, which is the one the rest of AkadVerse uses.
  const userIds = rows.flatMap((row) => row.userId ?? []);
  const [users, profiles] = await Promise.all([
    prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, email: true, institutionMembership: { select: { createdAt: true } } } }),
    admin.db.studentProfile.findMany({ where: { userId: { in: userIds } }, select: { userId: true, level: true } }),
  ]);
  // Before that, the email is the one on the list.
  const account = new Map(users.map((user) => [user.id, user])), level = new Map(profiles.map((row) => [row.userId, row.level]));
  return {
    total, page, pages,
    people: rows.map((row) => {
      const user = row.userId ? account.get(row.userId) : undefined;
      return {
        id: row.id, name: [row.firstName, row.otherNames, row.lastName].filter(Boolean).join(" "), email: user?.email ?? row.email, role: "Student" as const,
        joinedAt: user?.institutionMembership?.createdAt.toISOString() ?? null, department: row.programme.department.name, programme: row.programme.name,
        level: (row.userId && level.get(row.userId)) || levelInYear(row, row.programme.durationYears, year),
        matricNumber: row.matricNumber, regNumber: row.regNumber, admissionYear: row.admissionYear,
      };
    }),
  };
}
