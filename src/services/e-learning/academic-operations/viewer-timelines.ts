import type { AcademicContext } from "../tenancy/context";
import { getCurrentAcademicContext } from "../shared/academic-calendar";
import { readOperationSettings } from "../academic-policies/operation-settings";
import { timelineActivityLabel } from "./rules";
export async function viewerTimelines(ctx: AcademicContext) {
  const [current, settings, faculty] = await Promise.all([getCurrentAcademicContext(ctx), readOperationSettings(ctx), ctx.role === "faculty" ? ctx.db.facultyProfile.findUnique({ where: { userId: ctx.userId }, select: { isLevelAdviser: true } }) : null]);
  if (!current?.session || !current.semester) return { rows: [], timeZone: settings.available ? settings.values.timeZone : "UTC", serverNow: Date.now() };
  const allowed = ctx.role === "student" ? ["COURSE_REGISTRATION", "CHANGE_OF_COURSE", "MAKEUP_APPLICATION", "RESULT_REVALIDATION"] : ["RESULT_UPLOAD", ...(faculty?.isLevelAdviser || ctx.role === "hod" ? ["COURSE_REGISTRATION_APPROVAL"] : [])];
  const rows = await ctx.db.academicTimeFrame.findMany({ where: { academicSessionId: current.session.id, semesterId: current.semester.id, state: { not: "DRAFT" }, audience: { in: ["ALL", ctx.role.toUpperCase(), ...(ctx.role === "hod" ? ["FACULTY"] : [])] } }, orderBy: { startDate: "asc" } });
  return { rows: rows.filter(row => allowed.includes(row.type)).map(row => ({ id: row.id, title: timelineActivityLabel(row.type), name: row.name, description: row.description, start: row.startDate.toISOString(), end: row.endDate.toISOString(), state: row.state, href: ctx.role === "student" ? row.type === "COURSE_REGISTRATION" ? "/student/e-learning/course-control/registration" : row.type === "CHANGE_OF_COURSE" ? "/student/e-learning/course-control/add-drop" : null : row.type === "RESULT_UPLOAD" ? "/faculty/e-learning/results" : ctx.role === "hod" ? "/hod/e-learning/approvals/course-registration" : "/faculty/e-learning/level-adviser/registrations" })), timeZone: settings.available ? settings.values.timeZone : "UTC", serverNow: Date.now() };
}
