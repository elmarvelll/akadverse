// The institution admin's directories: the school's approved students and staff, a page at a time. Read only.
// The accounts live in the Core database and their academic details in the E-Learning one, so a page of accounts is
// read first and its details after.
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import { isDapu } from "@/services/e-learning/tenancy/responsibilities";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";

export const PEOPLE_PAGE_SIZE = 25;

// HOD and DAPU are lecturers with a responsibility; accounts from before that change still have the hod or dapu role.
// "dapu" is narrowed to the lecturers who hold it (isDapu).
const ROLES = { students: ["student"], staff: ["faculty", "hod", "dapu"], lecturers: ["faculty", "hod"], dapu: ["faculty", "dapu"] } as const;
export type PeopleGroup = keyof typeof ROLES;

/** Working accounts of one school with this approval. The overview's counts use it too, so they match the directories. */
export const membersOf = (institutionId: string, staffStatus: "APPROVED" | "PENDING") =>
  ({ disabledAt: null, institutionMembership: { is: { institutionId, isActive: true, staffStatus } } }) satisfies Prisma.UserWhereInput;

export interface DirectoryPerson {
  /** The account's id, or the row's on the uploaded list. Someone on a list who hasn't signed up has no email or join date. */
  id: string; name: string; email: string | null; role: "Student" | "Lecturer" | "HOD" | "DAPU"; joinedAt: string | null;
  department: string | null; programme: string | null; level: number | null; matricNumber: string | null;
  /** Only on the uploaded lists (student-list and staff-list services). */
  regNumber?: string | null; admissionYear?: number; staffId?: string;
  /** Staff only: their account, once they have one. */
  userId?: string | null;
  /** Staff only: their row on the staff list, which their page is about. Older accounts may not be on it. */
  recordId?: string | null;
}
export interface PeoplePage { people: DirectoryPerson[]; total: number; page: number; pages: number }

/** One page of a group, by name. `query` matches every word against names and email, or a student's whole matric number. */
export async function listPeople(admin: SchoolAdmin, input: { group: string; query?: string; page?: number }): Promise<PeoplePage> {
  if (!Object.hasOwn(ROLES, input.group)) throw badRequest("Choose students or staff.");
  const group = input.group as PeopleGroup;
  const query = (input.query ?? "").trim().slice(0, 100);

  const where: Prisma.UserWhereInput = { ...membersOf(admin.institutionId, "APPROVED"), role: { in: [...ROLES[group]] }, ...(group === "dapu" ? { AND: [await isDapu(admin.institutionId)] } : {}) };
  if (query) {
    const contains = (word: string) => ({ contains: word, mode: "insensitive" as const });
    const matric = group === "students"
      ? await admin.db.studentProfile.findMany({ where: { matricNumber: { equals: query, mode: "insensitive" } }, select: { userId: true }, take: 10 })
      : [];
    where.OR = [
      { AND: query.split(/\s+/).map((word) => ({ OR: [{ firstName: contains(word) }, { lastName: contains(word) }, { email: contains(word) }] })) },
      { id: { in: matric.map((row) => row.userId) } },
    ];
  }

  const total = await prisma.user.count({ where });
  const pages = Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(input.page || 1)));
  const users = await prisma.user.findMany({
    where, orderBy: [{ firstName: "asc" }, { lastName: "asc" }, { id: "asc" }], skip: (page - 1) * PEOPLE_PAGE_SIZE, take: PEOPLE_PAGE_SIZE,
    select: { id: true, firstName: true, lastName: true, email: true, role: true, institutionMembership: { select: { createdAt: true } }, createdAt: true },
  });

  const mine = { where: { userId: { in: users.map((user) => user.id) } } };
  const department = { select: { name: true } };
  const [students, lecturers, hods, dapus, records] = await Promise.all([
    group === "students" ? admin.db.studentProfile.findMany({ ...mine, select: { userId: true, level: true, matricNumber: true, department, programme: { select: { name: true } } } }) : [],
    group === "students" ? [] : admin.db.facultyProfile.findMany({ ...mine, select: { userId: true, department } }),
    group === "students" ? [] : admin.db.hodProfile.findMany({ ...mine, select: { userId: true, department } }),
    group === "students" ? [] : admin.db.dapuProfile.findMany({ ...mine, select: { userId: true } }),
    group === "students" ? [] : admin.db.staffRecord.findMany({ ...mine, select: { id: true, userId: true } }),
  ]);
  const student = new Map(students.map((row) => [row.userId, row]));
  const lecturer = new Map(lecturers.map((row) => [row.userId, row]));
  const hod = new Map(hods.map((row) => [row.userId, row]));
  const dapu = new Set(dapus.map((row) => row.userId));
  const record = new Map(records.map((row) => [row.userId, row.id]));

  return {
    total, page, pages,
    people: users.map(({ id, firstName, lastName, email, role, institutionMembership, createdAt }) => ({
      id, name: `${firstName} ${lastName}`.trim(), email, joinedAt: (institutionMembership?.createdAt ?? createdAt).toISOString(),
      role: role === "student" ? "Student" : role === "dapu" || dapu.has(id) ? "DAPU" : role === "hod" || hod.has(id) ? "HOD" : "Lecturer",
      department: (student.get(id) ?? hod.get(id) ?? lecturer.get(id))?.department.name ?? null,
      ...(group === "students" ? {} : { userId: id, recordId: record.get(id) ?? null }),
      programme: student.get(id)?.programme?.name ?? null, level: student.get(id)?.level ?? null, matricNumber: student.get(id)?.matricNumber ?? null,
    })),
  };
}
