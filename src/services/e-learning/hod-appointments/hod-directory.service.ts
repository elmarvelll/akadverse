import type { AcademicContext } from "../tenancy/context";
import { assertDapu } from "../academic-administration/periods.service";
import { fullName, resolveIdentities, searchApprovedLecturers } from "../shared/identity";
import { notFound } from "@/lib/service-error";

export const directoryPage = (value: number) => Number.isFinite(value) ? Math.max(1, Math.min(100000, Math.trunc(value) || 1)) : 1;
export async function departmentHodPage(scope: AcademicContext, search = "", requestedPage = 1) {
  assertDapu(scope);
  const where = search.trim() ? { name: { contains: search.trim().slice(0, 100), mode: "insensitive" as const } } : {};
  const requested = directoryPage(requestedPage);
  const readPage = (page: number) => scope.db.department.findMany({ where, orderBy: [{ name: "asc" }, { id: "asc" }], take: 5, skip: (page - 1) * 5, select: { id: true, name: true, code: true, hodProfiles: { select: { userId: true } } } });
  const [total, requestedRows] = await Promise.all([scope.db.department.count({ where }), readPage(requested)]);
  const pages = Math.max(1, Math.ceil(total / 5));
  const page = Math.min(requested, pages);
  const departments = page === requested ? requestedRows : await readPage(page);
  const identities = await resolveIdentities(departments.flatMap(d => d.hodProfiles[0] ? [d.hodProfiles[0].userId] : []));
  return { total, pages, page, rows: departments.map(d => ({ id: d.id, name: d.name, code: d.code, hod: d.hodProfiles[0] ? { userId: d.hodProfiles[0].userId, name: fullName(identities.get(d.hodProfiles[0].userId)), email: identities.get(d.hodProfiles[0].userId)?.email ?? "Unavailable" } : null })) };
}
export async function departmentalHodCandidates(scope: AcademicContext, departmentId: string, search = "", requestedPage = 1) {
  assertDapu(scope);
  if (!await scope.db.department.findUnique({ where: { id: departmentId }, select: { id: true } })) throw notFound("Department not found.");
  const profiles = await scope.db.facultyProfile.findMany({ where: { departmentId }, select: { userId: true } });
  const appointments = await scope.db.hodProfile.findMany({ where: { userId: { in: profiles.map(p => p.userId) } }, select: { userId: true } });
  // Nobody is HOD and DAPU at once.
  const dapus = await scope.db.dapuProfile.findMany({ select: { userId: true } });
  const occupied = new Set([...appointments, ...dapus].map(a => a.userId));
  const page = directoryPage(requestedPage);
  const result = await searchApprovedLecturers(scope.institutionId, profiles.filter(p => !occupied.has(p.userId)).map(p => p.userId), search, page);
  const advising = await scope.db.levelAdvisorAssignment.findMany({ where: { facultyUserId: { in: result.rows.map(p => p.id) }, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } }, select: { facultyUserId: true, level: true } });
  return { total: result.total, page, pages: Math.max(1, Math.ceil(result.total / 10)), rows: result.rows.map(p => ({ userId: p.id, name: fullName(p), email: p.email, advises: advising.filter(a => a.facultyUserId === p.id).map(a => a.level) })) };
}
