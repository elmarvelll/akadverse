import type { AcademicScope } from "../tenancy/context";
import type { AcademicTransaction } from "../tenancy/database";
import { conflict, notFound } from "@/lib/service-error";
import { semesterDatesWithinSession } from "../academic-administration/rules";

export async function activeOperationPeriod(scope: { institutionId: string; db: Pick<AcademicScope["db"], "academicSession" | "semester" | "$queryRaw"> | AcademicTransaction }, sessionId: string, semesterId: string) {
  if (!sessionId || !semesterId) throw conflict("Choose the active academic session and semester before editing or uploading.");
  const [session, currentSemesters, workspaces] = await Promise.all([
    scope.db.academicSession.findUnique({ where: { id: sessionId }, include: { semesters: true } }),
    scope.db.semester.count({ where: { isCurrent: true } }),
    scope.db.$queryRaw<{ timeZone: string }[]>`SELECT "timeZone" FROM "AcademicWorkspace" WHERE "institutionId" = ${scope.institutionId}`,
  ]);
  if (!session) throw notFound("Academic session not found.");
  const semester = session.semesters.find(row => row.id === semesterId);
  if (!semester) throw notFound("Semester not found in this session.");
  if (!session.isCurrent || !session.isActive || session.completedAt || !semester.isCurrent || !semester.isActive || semester.completedAt || currentSemesters !== 1) throw conflict("Calendar, timetable and operational changes require the active session and exactly one active semester. Historical and inactive periods are read-only.");
  if (!semesterDatesWithinSession(semester.startDate, semester.endDate, session)) throw conflict("Configure valid semester dates within the session's years before uploading or editing.");
  const workspace = workspaces[0];
  if (!workspace) throw conflict("Institution workspace configuration is unavailable.");
  try { new Intl.DateTimeFormat("en", { timeZone: workspace.timeZone }).format(); } catch { throw conflict("Configure a valid institution time zone first."); }
  return { session, semester, timeZone: workspace.timeZone };
}
