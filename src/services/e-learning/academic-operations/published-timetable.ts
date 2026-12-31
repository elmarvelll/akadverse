import type { AcademicContext } from "../tenancy/context";
import type { Prisma } from "@/generated/prisma-elearning";
import { getAssignedCourses } from "../courses/assigned-courses.service";

/** Audience membership comes from approved registrations and explicit allocation links. */
export async function publishedTimetable(ctx: AcademicContext, sessionId: string, semesterId: string) {
  let studentMapping:{programmeId:string;explicit:Set<string>}|null=null;
  let access: Prisma.TimetableEntryWhereInput;
  if (ctx.role === "dapu") access = {};
  else if (ctx.role === "hod") {
    const profile = await ctx.db.hodProfile.findUnique({ where: { userId: ctx.userId } });
    if (!profile) return [];
    access = { OR: [{ audiences: { some: { curriculumCourse: { programme: { departmentId: profile.departmentId } } } } }, { versionId: null, course: { departmentId: profile.departmentId } }] };
  } else if (ctx.role === "faculty") {
    const session = await ctx.db.academicSession.findUnique({ where: { id: sessionId } });
    const semester = await ctx.db.semester.findUnique({ where: { id: semesterId } });
    if (!session || !semester) return [];
    const courses = await getAssignedCourses(ctx, ctx.userId, { session, semester });
    // Current teaching assignments authorize access; stored import suggestions
    // cannot retain access after a lecturer is reassigned.
    access = { courseId: { in: courses.map(c => c.id) } };
  } else if (ctx.role === "student") {
    const [profile, registrations, legacy] = await Promise.all([
      ctx.db.studentProfile.findUnique({ where: { userId: ctx.userId } }),
      ctx.db.studentCourseRegistration.findMany({ where: { studentUserId: ctx.userId, status: "APPROVED", courseOffering: { semester: { academicSessionId: sessionId }, semesterId } }, select: { courseOffering: { select: { curriculumCourseId: true } } } }),
      ctx.db.courseRegistrationItem.findMany({ where: { courseRegistration: { studentUserId: ctx.userId, status: "APPROVED", academicSessionId: sessionId, semesterId } }, select: { courseId: true } }),
    ]);
    if (!profile?.programmeId) return [];
    studentMapping={programmeId:profile.programmeId,explicit:new Set(registrations.map(r=>r.courseOffering.curriculumCourseId))};
    const legacyCourseIds = legacy.map(row => row.courseId);
    access = { OR: [
      { audiences: { some: { curriculumCourseId: { in: registrations.map(r => r.courseOffering.curriculumCourseId) } } } },
      // Approved legacy registrations include carryovers: match programme and course,
      // never the student's present level alone.
      { courseId: { in: legacyCourseIds }, audiences: { some: { curriculumCourse: { programmeId: profile.programmeId } } } },
      { versionId: null, courseId: { in: legacyCourseIds } },
    ] };
  } else return [];
  const rows=await ctx.db.timetableEntry.findMany({ where: { academicSessionId: sessionId, semesterId, isApproved: true, AND: [access, { OR: [{ versionId: null }, { version: { status: "PUBLISHED" } }] }] }, include: { course: true, audiences:{include:{curriculumCourse:{select:{programmeId:true}}}} }, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }, { id: "asc" }], take: 2000 });
  if(!studentMapping)return rows;
  const groups=new Map<string,Set<string>>();
  for(const row of rows){if(!row.versionId)continue;const group=JSON.stringify(row.audiences.filter(a=>a.curriculumCourse.programmeId===studentMapping!.programmeId).map(a=>a.curriculumCourseId).sort());const known=groups.get(row.courseId)??new Set<string>();known.add(group);groups.set(row.courseId,known);}
  // The older registration format identifies a course but no teaching group.
  // Multiple distinct audience groups therefore require an explicit offering
  // registration rather than assigning that student to every parallel class.
  return rows.filter(row=>!row.versionId||row.audiences.some(a=>studentMapping!.explicit.has(a.curriculumCourseId))||groups.get(row.courseId)?.size===1);
}
