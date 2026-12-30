import type { AcademicSession, Semester, SemesterSlot } from "@/generated/prisma-elearning";
import type { AcademicFoundation } from "./foundation-data";
import type { WorkspaceState } from "../tenancy/workspace";

import type { AcademicScope } from "../tenancy/context";
import { levelsFor } from "../shared/levels";
import { conflict } from "@/lib/service-error";
import { validRange, semesterDatesWithinSession } from "./rules";

type ReadScope = { institutionId: string; db: Pick<AcademicScope["db"], "semester" | "college" | "department" | "programme" | "course" | "curriculum" | "semesterSlot" | "academicSession" | "curriculumAssignment" | "curriculumCourse" | "$queryRaw"> };

type ReadinessOptions = {
  foundationData?: AcademicFoundation;
  storedSlots?: SemesterSlot[];
  workspace?: WorkspaceState;
  sessions?: (AcademicSession & { semesters: Semester[] })[];
  currentOnly?: boolean;
  includeHistory?: boolean;
};

export async function academicReadiness(scope: ReadScope, selectedSessionId?: string, selectedSemesterId?: string, options: ReadinessOptions = {}) {
  return (async () => evaluateAcademicReadiness(await loadAcademicReadinessInputs(scope, selectedSessionId, selectedSemesterId, options)))();
}

export async function loadAcademicReadinessInputs(scope: ReadScope, selectedSessionId?: string, selectedSemesterId?: string, options: ReadinessOptions = {}) {
  const currentOnly = options.currentOnly ?? !options.includeHistory;
  const [colleges, departments, programmes, courses, published, storedSlots, sessions, workspaces] = await Promise.all([
    options.foundationData ? options.foundationData.colleges : scope.db.college.count(),
    options.foundationData ? options.foundationData.departments.length : scope.db.department.count(),
    options.foundationData ? options.foundationData.programmes : scope.db.programme.findMany({ select: { id: true, name: true, durationYears: true } }),
    options.foundationData ? options.foundationData.activeCourses : scope.db.course.count({ where: { isActive: true } }),
    options.foundationData ? options.foundationData.activePublished : scope.db.curriculum.count({ where: { status: "PUBLISHED", isActive: true } }),
    options.storedSlots ?? scope.db.semesterSlot.findMany({ orderBy: { sequence: "asc" } }),
    options.sessions ?? scope.db.academicSession.findMany({ where: options.includeHistory ? undefined : { OR: [{ isCurrent: true, isActive: true, completedAt: null }, ...(selectedSessionId ? [{ id: selectedSessionId }] : [])] }, include: { semesters: { orderBy: { sequence: "asc" } } }, orderBy: [{ startYear: "desc" }, { name: "desc" }] }),
    options.workspace ? [options.workspace] : scope.db.$queryRaw<{ semesterNames: string[] }[]>`SELECT "semesterNames" FROM "AcademicWorkspace" WHERE "institutionId" = ${scope.institutionId}`,
  ]);
  const levels = [...new Set(programmes.flatMap(p => levelsFor(p.durationYears)))].sort((a, b) => a - b);
  const activeSession = sessions.find(s => s.isCurrent && s.isActive && !s.completedAt) ?? null;
  const session = sessions.find(s => s.id === selectedSessionId) ?? (selectedSessionId ? null : activeSession);
  const definitionNames = workspaces[0]?.semesterNames ?? [];
  // Compare against every expected institutional definition, not slots derived from existing instances.
  const slots = definitionNames.flatMap((name, index) => {
    const slot = storedSlots.find(item => item.name === name);
    return slot ? [{ ...slot, sequence: index + 1 }] : [];
  });
  const semester = session?.semesters.find(s => selectedSemesterId ? s.id === selectedSemesterId : s.isCurrent && s.isActive) ?? null;
  const intendedSemester = semester ?? session?.semesters.find(s => validRange(s.startDate, s.endDate)) ?? session?.semesters[0] ?? null;
  const otherCurrentSemesterRequest = currentOnly && session
    ? scope.db.semester.findFirst({
      where: { isCurrent: true, ...(semester ? { id: { not: semester.id } } : {}) },
      select: { id: true, name: true, academicSession: { select: { name: true } } },
    }).then(row => row ? { ...row, sessionName: row.academicSession.name } : undefined)
    : sessions.flatMap(s => s.semesters.map(sem => ({ ...sem, sessionName: s.name }))).find(s => s.isCurrent && s.id !== semester?.id);
  const assignmentsRequest = session ? scope.db.curriculumAssignment.findMany({ where: { academicSessionId: session.id }, include: { curriculum: { select: { id: true, name: true, version: true, programmeId: true, status: true, publishedAt: true, isActive: true } } } }) : [];
  const selectedStart = semester?.startDate;
  const selectedEnd = semester?.endDate;
  const overlapRequest = selectedStart && selectedEnd
    ? currentOnly
      ? scope.db.semester.findFirst({
        where: { id: { not: semester.id }, startDate: { lte: selectedEnd }, endDate: { gte: selectedStart } },
        select: { id: true, name: true, academicSession: { select: { name: true } } },
      }).then(row => row ? { ...row, sessionName: row.academicSession.name } : undefined)
      : sessions.flatMap(s => s.semesters.map(x => ({ ...x, sessionName: s.name }))).find(s => s.id !== semester!.id && s.startDate && s.endDate && s.startDate <= selectedEnd && s.endDate >= selectedStart)
    : undefined;
  const [otherCurrentSemester, assignments, overlap] = await Promise.all([otherCurrentSemesterRequest, assignmentsRequest, overlapRequest]);
  const curriculumIds = [...new Set(assignments.map(a => a.curriculumId))];
  const allocations = curriculumIds.length ? await scope.db.curriculumCourse.findMany({ where: { curriculumId: { in: curriculumIds }, isActive: true }, select: { curriculumId: true, programmeId: true, level: true, semesterSlotId: true, course: { select: { isActive: true } } } }) : [];
  return { colleges, departments, programmes, courses, published, storedSlots, sessions, levels, activeSession, session, definitionNames, slots, semester, intendedSemester, otherCurrentSemester, assignments, allocations, overlap };
}

export function evaluateAcademicReadiness(input: Awaited<ReturnType<typeof loadAcademicReadinessInputs>>) {
  const { colleges, departments, programmes, courses, published, sessions, levels, activeSession, session, definitionNames, slots, semester, intendedSemester, otherCurrentSemester, assignments, allocations, overlap } = input;
  const foundation = [
    { code: "STRUCTURE", label: "Institutional academic structure", complete: colleges > 0 && departments > 0 && programmes.length > 0 && levels.length > 0, href: "/dapu/e-learning/settings" },
    { code: "DEFINITIONS", label: "Institutional semester definitions", complete: definitionNames.length > 0 && definitionNames.every(n => !!n.trim()) && new Set(definitionNames.map(name => name.trim().toLowerCase())).size === definitionNames.length, href: "/dapu/e-learning/sessions-semesters" },
    { code: "COURSES", label: "Active institutional courses", complete: courses > 0, href: "/dapu/e-learning/course-management" },
    { code: "CURRICULA", label: "Published curricula", complete: published > 0, href: "/dapu/e-learning/curriculum-management" },
  ];
  const activeAllocationKeys = new Set(allocations.filter(a => a.course.isActive).map(a => JSON.stringify([a.curriculumId, a.programmeId, a.level, a.semesterSlotId])));
  const programmeLevels = new Map(programmes.map(p => [p.id, levelsFor(p.durationYears)]));
  const coverage = levels.map(level => {
    const assignment = assignments.find(a => a.level === level);
    const problems: string[] = [];
    if (!assignment) problems.push(`${level} Level has no assigned curriculum.`);
    else {
      if (assignment.curriculum.programmeId || assignment.curriculum.status !== "PUBLISHED" || !assignment.curriculum.isActive || !assignment.curriculum.publishedAt) problems.push(`${level} Level curriculum is not eligible and published.`);
      // No empty-semester exemption exists in the current curriculum model. Never infer an exemption from missing rows.
      const requiredSlots = semester ? [semester.semesterSlotId ?? slots.find(s => s.name === semester.name)?.id].filter((s): s is string => !!s) : slots.map(s => s.id);
      if (!requiredSlots.length) problems.push(`${level} Level has no resolvable semester definition.`);
      for (const programme of programmes.filter(p => programmeLevels.get(p.id)!.includes(level))) {
        for (const slotId of requiredSlots) if (!activeAllocationKeys.has(JSON.stringify([assignment.curriculumId, programme.id, level, slotId]))) problems.push(`${programme.name}, ${level} Level: missing active courses for ${slots.find(s => s.id === slotId)?.name ?? "semester"}.`);
      }
    }
    return { level, assignment: assignment ?? null, valid: problems.length === 0, problems };
  });
  const foundationalComplete = foundation.every(r => r.complete);
  const assignmentsComplete = levels.length > 0 && coverage.every(c => c.valid);
  const semesterDatesAligned = !!session && semesterDatesWithinSession(semester?.startDate ?? null, semester?.endDate ?? null, session);
  const sessionInstancesComplete = !!session && session.semesters.length > 0 && slots.length === definitionNames.length && slots.length === session.semesters.length && slots.every(slot => session.semesters.some(s => s.semesterSlotId === slot.id || (s.name === slot.name && s.sequence === slot.sequence)));
  const missing = [...foundation.filter(r => !r.complete).map(r => r.label), ...coverage.flatMap(c => c.problems)];
  if (!session) missing.push("Create or select an academic session.");
  if (session && !sessionInstancesComplete) missing.push("The session is missing institutional semester instances.");
  if (!session?.isCurrent || !session.isActive || session.completedAt) missing.push("Activate the academic session.");
  if (!semester?.isCurrent || !semester.isActive) missing.push("Activate a semester in Sessions & Semesters.");
  if (!intendedSemester || !validRange(intendedSemester.startDate, intendedSemester.endDate)) missing.push("Configure the intended semester's start and end dates.");
  if (session && intendedSemester && validRange(intendedSemester.startDate, intendedSemester.endDate) && !semesterDatesWithinSession(intendedSemester.startDate, intendedSemester.endDate, session)) missing.push("Semester dates must fall within the parent academic session's configured start and end years.");
  if (otherCurrentSemester) missing.push(`${otherCurrentSemester.name} of ${otherCurrentSemester.sessionName} is currently active. Deactivate it before activating another semester.`);
  if (overlap) missing.push(`Semester dates overlap ${overlap.name} of ${overlap.sessionName}.`);
  const canActivateSession = foundationalComplete && sessionInstancesComplete && !!session && session.isActive && !session.completedAt && !session.isCurrent && !activeSession;
  const canActivateSemester = foundationalComplete && assignmentsComplete && sessionInstancesComplete && !!session?.isCurrent && session.isActive && !session.completedAt && !semester?.completedAt && semesterDatesAligned && !overlap && !otherCurrentSemester;
  const canAccessAcademicOperations = foundationalComplete && assignmentsComplete && sessionInstancesComplete && !!activeSession && session?.id === activeSession.id && !!semester?.isCurrent && semester.isActive && !semester.completedAt && semesterDatesAligned && !overlap && !otherCurrentSemester;
  return { foundation, foundationalComplete, levels, coverage, assignmentsComplete, sessionInstancesComplete, activeSession, session, semester, intendedSemester, sessions, slots, missing, canActivateSession, canActivateSemester, canAccessAcademicOperations };

}

export async function requireAcademicOperations(scope: ReadScope) {
  const readiness = await academicReadiness(scope);
  if (!readiness.canAccessAcademicOperations) throw conflict(`Academic Operations is locked. ${readiness.missing.slice(0, 6).join(" ")}`);
  return readiness;
}
