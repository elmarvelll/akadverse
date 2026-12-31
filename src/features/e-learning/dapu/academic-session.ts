export const DAPU_HOME = "/dapu/e-learning";
export const DAPU_SETUP = `${DAPU_HOME}/sessions-semesters`;

type CalendarDate = Date | string | null;
export type DapuSemester = { id: string; name: string; sequence: number; isCurrent: boolean; isActive: boolean; startDate: CalendarDate; endDate: CalendarDate };
export type DapuSession = { id: string; name: string; isCurrent: boolean; isActive: boolean; startDate: CalendarDate; endDate: CalendarDate; semesters: DapuSemester[] };
export type DapuAcademicState = { sessionId: string | null; sessionActive: boolean; semesterId: string | null; semesterName: string | null; semesterActive: boolean; sessionName?: string | null; operationsAllowed?: boolean; missingRequirements?: string[]; readinessPending?: boolean };

export function academicState(sessions: DapuSession[]): DapuAcademicState {
  const session = sessions.find(item => item.isCurrent && item.isActive);
  const semester = session?.semesters.find(item => item.isCurrent && item.isActive);
  return { sessionId: session?.id ?? null, sessionName: session?.name ?? null, sessionActive: !!session?.isCurrent && !!session?.isActive, semesterId: semester?.id ?? null, semesterName: semester?.name ?? null, semesterActive: !!semester };
}

export const operationsReady = (state: DapuAcademicState) => state.sessionActive && state.semesterActive && state.operationsAllowed === true;
export const DAPU_OPERATION_PATHS = ["calendar-timelines", "timeframes", "timetables", "timetable", "applications-approvals", "announcements"].map(path => `${DAPU_HOME}/${path}`);
export const isDapuOperation = (pathname: string) => DAPU_OPERATION_PATHS.some(path => pathname === path || pathname.startsWith(`${path}/`));
export const daysBetween = (start: CalendarDate, end: CalendarDate) => start && end ? Math.max(0, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86400000)) : null;
export const displayDate = (date: CalendarDate) => date ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date)) : "Not configured";
export const calendarStatus = (item: { isActive: boolean; isCurrent: boolean; startDate: CalendarDate; endDate: CalendarDate; completedAt?: CalendarDate }) => item.completedAt ? "Completed" : item.isCurrent && item.isActive ? "Active" : "Inactive";

export function validateSemesterDates(start: string, end: string, sessionStart: CalendarDate, sessionEnd: CalendarDate) {
  const from = new Date(`${start}T00:00:00Z`).getTime();
  const to = new Date(`${end}T00:00:00Z`).getTime();
  if (!Number.isFinite(from) || !Number.isFinite(to)) return "Choose a start date and an end date.";
  if (to <= from) return "The end date must be after the start date.";
  if (sessionStart && from < new Date(sessionStart).getTime()) return "The semester cannot start before its academic session.";
  if (sessionEnd && to > new Date(sessionEnd).getTime()) return "The semester cannot end after its academic session.";
  return null;
}

export const DAPU_PREPARATION_PATHS = ["calendar-timelines", "applications-approvals", "timetables", "announcements"].map(path => `${DAPU_HOME}/${path}`);

/** Resolve the setup screen selection before running its readiness assessment. */
export function selectSetupSession<T extends { id: string; isCurrent: boolean; isActive: boolean; completedAt: Date | null }>(sessions: T[], selectedId?: string): T | null {
  if (selectedId) return sessions.find(session => session.id === selectedId) ?? null;
  return sessions.find(session => session.isCurrent && session.isActive && !session.completedAt)
    ?? sessions.find(session => !session.completedAt)
    ?? null;
}
