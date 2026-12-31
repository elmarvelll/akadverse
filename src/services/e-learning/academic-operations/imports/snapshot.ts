import { activeOperationPeriod } from "../active-period";
import { proposalHash } from "./preview-token";
import { approvedLecturerIds } from "../../shared/identity";
import { conflict } from "@/lib/service-error";
import type { AcademicTransaction } from "../../tenancy/database";

export async function importSnapshot(scope: { institutionId: string; db: AcademicTransaction }, sessionId: string, semesterId: string) {
  const period = await activeOperationPeriod(scope, sessionId, semesterId);
  const [assignments, courses, programmes, departments, colleges] = await Promise.all([
    scope.db.curriculumAssignment.findMany({ where: { academicSessionId: sessionId }, include: { curriculum: { select: { id: true, status: true, isActive: true, updatedAt: true } } }, orderBy: { id: "asc" } }),
    scope.db.course.findMany({ where: { isActive: true }, select: { id: true, code: true, title: true, updatedAt: true }, orderBy: { id: "asc" }, take: 20001 }),
    scope.db.programme.findMany({ select: { id: true, code: true, name: true, departmentId: true, durationYears: true, updatedAt: true }, orderBy: { id: "asc" } }),
    scope.db.department.findMany({ select: { id: true, code: true, name: true, collegeId: true }, orderBy: { id: "asc" } }),
    scope.db.college.findMany({ select: { id: true, code: true, name: true }, orderBy: { id: "asc" } }),
  ]);
  if (courses.length > 20000) throw conflict("This catalogue exceeds the current import lookup limit. Use a smaller reviewed import scope.");
  const selected = assignments.filter(a => a.curriculum.status === "PUBLISHED" && a.curriculum.isActive);
  const allocations = selected.length ? await scope.db.curriculumCourse.findMany({ where: {
    isActive: true, course: { isActive: true }, semesterSlotId: period.semester.semesterSlotId ?? "__missing_slot__",
    OR: selected.map(a => ({ curriculumId: a.curriculumId, level: a.level })),
  }, select: { id: true, courseId: true, programmeId: true, level: true, courseType: true, updatedAt: true, curriculumId: true }, orderBy: { id: "asc" }, take: 20001 }) : [];
  if (allocations.length > 20000) throw conflict("This semester exceeds the current allocation import limit.");
  const [offerings, legacyTeachers] = await Promise.all([
    allocations.length ? scope.db.courseOffering.findMany({ where: { semesterId, curriculumCourseId: { in: allocations.map(a => a.id) } }, select: { curriculumCourseId: true, lecturers: { select: { facultyUserId: true } } } }) : [],
    scope.db.courseAssignment.findMany({ where: { academicSessionId: sessionId, semesterId }, select: { courseId: true, facultyUserId: true } }),
  ]);
  const allocationById = new Map(allocations.map(a => [a.id, a]));
  const proposedTeachers = [...legacyTeachers.map(t => ({ courseId: t.courseId, userId: t.facultyUserId })), ...offerings.flatMap(o => o.lecturers.map(l => ({ courseId: allocationById.get(o.curriculumCourseId)!.courseId, userId: l.facultyUserId })))].sort((a, b) => a.courseId.localeCompare(b.courseId) || a.userId.localeCompare(b.userId));
  const approved = await approvedLecturerIds(scope.institutionId, [...new Set(proposedTeachers.map(t => t.userId))]);
  const teachers = proposedTeachers.filter(t => approved.has(t.userId));
  return { period, courses, programmes, departments, colleges, allocations, teachers,
    revision: proposalHash({ semester: period.semester, zone: period.timeZone, assignments, courses, programmes, allocations, teachers }),
  };
}
export type ImportSnapshot = Awaited<ReturnType<typeof importSnapshot>>;
export function resolveCalendarAudience(value: string, snapshot: {programmes:{id:string;code:string;name:string}[];departments:{id:string;code:string;name:string}[];colleges:{id:string;code:string;name:string}[]}) {
  const text = value.trim();
  if (["ALL", "RETURNING", "FRESH", "STUDENT", "STAFF", "FACULTY", "HOD", "DAPU"].includes(text.toUpperCase()) || /^[1-7]00L$/.test(text.toUpperCase())) return text.toUpperCase();
  const explicit = text.match(/^(PROGRAMME|DEPARTMENT|COLLEGE):(.+)$/i);
  const collections = [["PROGRAMME", snapshot.programmes], ["DEPARTMENT", snapshot.departments], ["COLLEGE", snapshot.colleges]] as const;
  const matches = collections.flatMap(([kind, rows]) => !explicit || explicit[1].toUpperCase() === kind ? rows.filter(row => [row.id, row.code, row.name].some(v => v.toLowerCase() === (explicit?.[2] ?? text).toLowerCase())).map(row => `${kind}:${row.id}`) : []);
  if (matches.length !== 1) throw conflict(`Audience ${value} is unknown or ambiguous. Select an existing institutional scope explicitly.`);
  return matches[0];
}
