import type { AcademicContext } from "../tenancy/context";
import type { Prisma, DayOfWeek } from "@/generated/prisma-elearning";
import { lecturerAnnouncementAllocations } from "./announcements";
import { getStudentEligibleCourses } from "../courses/eligible-courses.service";
import { offeringPeriodFilter } from "../academic-administration/curriculum-resolution";

export interface TimetableFilters { course?: string; day?: string; programme?: string; level?: string; department?: string; venue?: string; lecturer?: string }
/** Audience allocations, never approval status or imported lecturer suggestions, grant visibility. */
export async function publishedTimetable(ctx: AcademicContext, sessionId: string, semesterId: string, filters: TimetableFilters = {}) {
  const days = ["MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY"];
  const day = typeof filters.day === "string" && days.includes(filters.day) ? filters.day : undefined;
  const [session, semester] = await Promise.all([ctx.db.academicSession.findUnique({ where: { id: sessionId } }), ctx.db.semester.findUnique({ where: { id: semesterId } })]);
  if (!session || !semester || semester.academicSessionId !== session.id) return [];
  let access: Prisma.TimetableEntryWhereInput;
  let audienceScope: Prisma.CurriculumCourseWhereInput = {};
  let officialExamCourses: string[] = [];
  let historicalStudent: {programmeId:string;explicit:Set<string>} | null = null;
  if (ctx.role === "dapu") access = {};
  else if (ctx.role === "hod") {
    const profile = await ctx.db.hodProfile.findUnique({ where: { userId: ctx.userId } });
    if (!profile) return [];
    audienceScope = {programme:{departmentId:profile.departmentId}};
    access = { OR: [{ audiences: { some: { curriculumCourse: { programme: { departmentId: profile.departmentId } } } } }, { versionId: null, course: { departmentId: profile.departmentId } }] };
  } else if (ctx.role === "faculty") {
    const assigned = await lecturerAnnouncementAllocations(ctx, {session,semester});
    audienceScope = {id:{in:assigned.map(a=>a.id)}};
    access = { OR: [{ audiences: { some: { curriculumCourseId: { in: assigned.map(a => a.id) } } } }, { versionId: null, courseId: { in: assigned.map(a => a.courseId) } }] };
  } else if (ctx.role === "student") {
    officialExamCourses = (await ctx.db.courseRegistrationItem.findMany({where:{courseRegistration:{studentUserId:ctx.userId,status:"APPROVED",academicSessionId:sessionId,semesterId}},select:{courseId:true}})).map(row=>row.courseId);
    if(session.isCurrent && session.isActive && !session.completedAt && semester.isCurrent && semester.isActive && !semester.completedAt) {
    const courses = await getStudentEligibleCourses(ctx, ctx.userId, { session, semester }, { includeLecturerNames: false });
    audienceScope = {id:{in:courses.map(c=>c.allocationId)}};
    access = { OR: [{ audiences: { some: { curriculumCourseId: { in: courses.map(c => c.allocationId) } } } }, { versionId: null, courseId: { in: courses.map(c => c.id) } }] };
    } else {
      const [profile,explicit,registrations] = await Promise.all([
        ctx.db.studentProfile.findUnique({where:{userId:ctx.userId}}),
        ctx.db.studentCourseRegistration.findMany({where:{studentUserId:ctx.userId,status:"APPROVED",courseOffering:{semesterId,semester:{academicSessionId:sessionId}}},select:{courseOffering:{select:{curriculumCourseId:true}}}}),
        ctx.db.courseRegistrationItem.findMany({where:{courseRegistration:{studentUserId:ctx.userId,status:"APPROVED",academicSessionId:sessionId,semesterId}},select:{courseId:true}}),
      ]);
      if(!profile?.programmeId)return [];
      const explicitIds=explicit.map(r=>r.courseOffering.curriculumCourseId),courseIds=registrations.map(r=>r.courseId);
      historicalStudent={programmeId:profile.programmeId,explicit:new Set(explicitIds)};
      audienceScope={OR:[{id:{in:explicitIds}},{programmeId:profile.programmeId,courseId:{in:courseIds}}]};
      access={OR:[{audiences:{some:{curriculumCourse:audienceScope}}},{versionId:null,courseId:{in:courseIds}}]};
    }
  } else return [];
  const allocationFilter = { ...(filters.programme ? { programmeId: filters.programme } : {}), ...(filters.level ? { level: Number(filters.level) || -1 } : {}), ...(filters.department ? { programme: { departmentId: filters.department } } : {}) };
  const audienceFilter: Prisma.TimetableEntryWhereInput = Object.keys(allocationFilter).length ? { OR: [{ audiences: { some: { curriculumCourse: {AND:[audienceScope,allocationFilter]} } } }, { versionId: null, course: { curriculumCourses: { some: { ...allocationFilter, offerings: { some: offeringPeriodFilter(sessionId, semesterId) } } } } }] } : {};
  const rows = await ctx.db.timetableEntry.findMany({ where: { academicSessionId: sessionId, semesterId, isApproved: true, ...(filters.course ? { courseId: filters.course } : {}), ...(day ? { dayOfWeek: day as DayOfWeek } : {}), ...(filters.venue ? { venue: { contains: filters.venue, mode: "insensitive" } } : {}), AND: [access, audienceFilter, ...(ctx.role === "student" ? [{OR:[{kind:"LECTURE"},{kind:"EXAMINATION",courseId:{in:officialExamCourses}}]}] : []), { OR: [{ versionId: null }, { version: { status: "PUBLISHED" } }] }] }, include: { course: true, audiences: { where:{curriculumCourse:audienceScope}, include: { curriculumCourse: { include: { programme: true, offerings: { where: offeringPeriodFilter(sessionId, semesterId), include: { lecturers: { select: { facultyUserId: true } } } } } } } } }, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }, { id: "asc" }], take: 1000 });
  if(!historicalStudent)return rows;
  const groups=new Map<string,Set<string>>();
  for(const row of rows){if(!row.versionId)continue;const key=JSON.stringify(row.audiences.map(a=>a.curriculumCourseId).sort());const known=groups.get(row.courseId)??new Set<string>();known.add(key);groups.set(row.courseId,known);}
  return rows.filter(row=>!row.versionId || row.audiences.some(a=>historicalStudent!.explicit.has(a.curriculumCourseId)) || groups.get(row.courseId)?.size===1);

}
