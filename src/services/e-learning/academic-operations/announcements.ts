import type { AcademicContext } from "../tenancy/context";
import type { Prisma } from "@/generated/prisma-elearning";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { withAcademicPeriod } from "../academic-administration/periods.service";
import { assertDapuCapability } from "@/lib/academic/dapu-capabilities";
import { getCurrentAcademicContext } from "../shared/academic-calendar";
import { getStudentEligibleCourses } from "../courses/eligible-courses.service";
import { offeringPeriodFilter } from "../academic-administration/curriculum-resolution";
import { text, instant } from "./rules";

export type AnnouncementTarget = { departmentIds?: string[]; programmeIds?: string[]; levels?: number[]; courseIds?: string[]; allocationIds?: string[] };
export function parseAnnouncementTarget(value: unknown): AnnouncementTarget {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw badRequest("Invalid announcement audience.");
  const result: AnnouncementTarget = {};
  for (const key of ["departmentIds", "programmeIds", "courseIds", "allocationIds"] as const) {
    const ids = (value as Record<string, unknown>)[key];
    if (ids === undefined) continue;
    if (!Array.isArray(ids) || ids.length > 100 || ids.some(id => typeof id !== "string" || !id || id.length > 100)) throw badRequest("Invalid announcement audience identifiers.");
    result[key] = [...new Set(ids)] as string[];
  }
  const levels = (value as Record<string, unknown>).levels;
  if (levels !== undefined) {
    if (!Array.isArray(levels) || levels.some(n => !Number.isInteger(n) || Number(n) < 100 || Number(n) > 700 || Number(n) % 100)) throw badRequest("Choose valid academic levels.");
    result.levels = [...new Set(levels)] as number[];
  }
  return result;
}
export async function lecturerAnnouncementAllocations(ctx: AcademicContext, period?: Awaited<ReturnType<typeof getCurrentAcademicContext>>) {
  const current = period ?? await getCurrentAcademicContext(ctx);
  if (!current?.session || !current.semester) return [];
  const links = await ctx.db.courseOfferingLecturer.findMany({ where: { facultyUserId: ctx.userId, courseOffering: offeringPeriodFilter(current.session.id, current.semester.id) }, include: { courseOffering: { include: { curriculumCourse: { include: { course: true, programme: true, curriculum: true } } } } } });
  const assignments = await ctx.db.curriculumAssignment.findMany({where:{academicSessionId:current.session.id,level:{in:[...new Set(links.map(link=>link.courseOffering.curriculumCourse.level))]}},select:{level:true,curriculumId:true}});
  const assigned = new Map(assignments.map(a=>[a.level,a.curriculumId]));
  return links.map(link => link.courseOffering.curriculumCourse).filter(row => row.isActive && row.course.isActive && row.curriculum.status === "PUBLISHED" && (assigned.has(row.level) ? assigned.get(row.level) === row.curriculumId : row.curriculum.academicSessionId === current.session!.id && row.curriculum.semesterId === current.semester!.id));
}
export async function saveAcademicAnnouncement(ctx: AcademicContext, input: { id?: string; sessionId: string; semesterId?: string; title: string; body: string; audience: string; publish: boolean; expiresAt?: string; reason: string; expectedUpdatedAt?: string; archive?: boolean; targeting?: unknown }) {
  if (!["dapu", "faculty"].includes(ctx.role)) throw forbidden("Only DAPU and assigned lecturers can publish announcements.");
  if (ctx.role === "dapu") assertDapuCapability(ctx, input.publish || input.archive ? "PUBLISH_OPERATIONS" : "EDIT_OPERATIONS");
  if (!["ALL", "STUDENT", "FACULTY", "HOD", "DAPU"].includes(input.audience)) throw badRequest("Choose an audience.");
  const targeting = parseAnnouncementTarget(input.targeting ?? {});
  return withAcademicPeriod(ctx, async tx => {
    const current = await getCurrentAcademicContext({ ...ctx, db: tx });
    if (!current?.session || !current.semester || current.session.id !== input.sessionId || input.semesterId && current.semester.id !== input.semesterId) throw conflict("Publish announcements in the active academic period.");
    const actor = { ...ctx, db: tx };
    if (ctx.role === "faculty") {
      if (input.audience !== "STUDENT" || !input.semesterId) throw forbidden("Lecturers may announce only to their current students.");
      const allocations = await lecturerAnnouncementAllocations(actor as AcademicContext);
      const selected = targeting.allocationIds ?? [];
      if (!selected.length || selected.some(id => !allocations.some(a => a.id === id))) throw forbidden("Select only your assigned teaching allocations.");
      const allowed = allocations.filter(a => selected.includes(a.id));
      if (targeting.courseIds?.some(id => !allowed.some(a => a.courseId === id)) || targeting.programmeIds?.some(id => !allowed.some(a => a.programmeId === id)) || targeting.levels?.some(level => !allowed.some(a => a.level === level))) throw forbidden("Audience is outside your teaching allocations.");
    }
    const ids = [targeting.departmentIds ?? [], targeting.programmeIds ?? [], targeting.courseIds ?? [], targeting.allocationIds ?? []];
    const counts = await Promise.all([
      tx.department.count({where:{id:{in:ids[0]}}}), tx.programme.count({where:{id:{in:ids[1]}}}),
      tx.course.count({where:{id:{in:ids[2]}}}), tx.curriculumCourse.count({where:{id:{in:ids[3]}}}),
    ]);
    if (counts.some((count,index)=>count!==ids[index].length)) throw badRequest("The audience contains an unavailable institutional record.");
    const old = input.id ? await tx.academicAnnouncement.findUnique({ where: { id: input.id } }) : null;
    if (input.id && !old) throw notFound();
    if (old && (old.createdByUserId !== ctx.userId && ctx.role !== "dapu")) throw forbidden("You may manage only your own announcements.");
    if (old && (old.updatedAt.toISOString() !== input.expectedUpdatedAt || old.academicSessionId !== input.sessionId || old.semesterId !== (input.semesterId || null))) throw conflict("Announcement changed. Refresh before saving.");
    if (old && old.authorRole !== ctx.role) throw forbidden("Manage this announcement only through its authorized publishing role.");
    const expiresAt = input.expiresAt ? instant(input.expiresAt) : null;
    if (expiresAt && expiresAt <= new Date() && !input.archive) throw badRequest("Expiry must be in the future.");
    const data = { title: text(input.title, "Title", 200), body: text(input.body, "Announcement", 12000), audience: input.audience, targeting: targeting as Prisma.InputJsonValue, status: input.archive ? "ARCHIVED" : input.publish ? "PUBLISHED" : "DRAFT", expiresAt, publishedAt: input.publish ? old?.publishedAt ?? new Date() : old?.publishedAt };
    const saved = old ? await tx.academicAnnouncement.update({ where: { id: old.id }, data }) : await tx.academicAnnouncement.create({ data: { ...data, authorRole: ctx.role, academicSessionId: input.sessionId, semesterId: input.semesterId || null, createdByUserId: ctx.userId } });
    await tx.academicOperationChange.create({ data: { academicSessionId: input.sessionId, semesterId: input.semesterId || null, kind: "ANNOUNCEMENT", entityKey: saved.id, action: input.archive ? "ARCHIVE" : input.publish ? "PUBLISH" : "SAVE", reason: text(input.reason || "Academic announcement", "Reason", 2000), actorUserId: ctx.userId, before: old ? JSON.parse(JSON.stringify(old)) : undefined, after: JSON.parse(JSON.stringify(saved)) } });
    // Deliberately no notification dependency: the persisted message is the publication.
    return saved;
  });
}

export async function listAcademicAnnouncements(ctx: AcademicContext, options: { own?: boolean; sessionId?: string; cursor?: string; unread?: boolean; source?: string; id?: string } = {}) {
  if (options.own && !["faculty", "dapu"].includes(ctx.role)) throw forbidden();
  const profile = ctx.role === "student" ? await ctx.db.studentProfile.findUnique({ where: { userId: ctx.userId } }) : null;
  const current = await getCurrentAcademicContext(ctx);
  const eligible = ctx.role === "student" && current ? await getStudentEligibleCourses(ctx, ctx.userId, current, { includeLecturerNames: false }) : [];
  const teaching = ctx.role === "faculty" || ctx.role === "hod" ? await lecturerAnnouncementAllocations(ctx) : [];
  const allocationIds = [...eligible.map(c => c.allocationId), ...teaching.map(a=>a.id)];
  const courseIds = [...eligible.map(c=>c.id), ...teaching.map(a=>a.courseId)];
  const department = ctx.role === "hod" ? await ctx.db.hodProfile.findUnique({ where: { userId: ctx.userId } }) : ctx.role === "faculty" ? await ctx.db.facultyProfile.findUnique({ where: { userId: ctx.userId } }) : null;
  const received: Prisma.AcademicAnnouncementWhereInput = { publishedAt: { not: null }, status: { in: ["PUBLISHED", "ARCHIVED"] }, audience: { in: ["ALL", ctx.role.toUpperCase(), ...(ctx.role === "hod" ? ["FACULTY"] : [])] }, ...(ctx.role !== "student" ? { authorRole: "dapu" } : {}) };
  const rows = await ctx.db.academicAnnouncement.findMany({ where: { ...(options.own ? { createdByUserId: ctx.userId, authorRole: ctx.role } : received), ...(options.id ? { id: options.id } : {}), ...(options.sessionId ? { academicSessionId: options.sessionId } : {}), ...(["courses", "lecturer"].includes(options.source ?? "") ? { AND: [{ authorRole: "faculty" }] } : ["institution", "staff"].includes(options.source ?? "") ? { AND: [{ authorRole: "dapu" }] } : options.source === "hod" ? { AND: [{ authorRole: "hod" }] } : {}), ...(options.unread ? { reads: { none: { userId: ctx.userId } } } : {}) }, include: { reads: { where: { userId: ctx.userId }, select: { readAt: true } } }, orderBy: { id: "desc" }, ...(options.cursor ? { cursor: { id: options.cursor }, skip: 1 } : {}), take: 51 });
  const page = rows.slice(0, 50);
  const authors = [...new Set(page.filter(r=>r.authorRole === "faculty").map(r=>r.createdByUserId))];
  const audienceAllocations = [...new Set(page.flatMap(row=>parseAnnouncementTarget(row.targeting).allocationIds??[]))];
  const audienceCourses = [...new Set(page.flatMap(row=>parseAnnouncementTarget(row.targeting).courseIds??[]))];
  const periods = [...new Map(page.map(row=>[`${row.academicSessionId}:${row.semesterId}`,{sessionId:row.academicSessionId,semesterId:row.semesterId}])).values()];
  const [allocationLabels, courseLabels, links, historical] = await Promise.all([
    audienceAllocations.length ? ctx.db.curriculumCourse.findMany({where:{id:{in:audienceAllocations}},include:{course:{select:{code:true}},programme:{select:{name:true}}}}) : [],
    audienceCourses.length ? ctx.db.course.findMany({where:{id:{in:audienceCourses}},select:{id:true,code:true}}) : [],
    authors.length ? ctx.db.courseOfferingLecturer.findMany({where:{facultyUserId:{in:authors},courseOffering:{OR:periods.filter(p=>p.semesterId).map(p=>offeringPeriodFilter(p.sessionId,p.semesterId!)),curriculumCourseId:{in:audienceAllocations}}},select:{facultyUserId:true,courseOffering:{select:{curriculumCourseId:true,semesterId:true,semester:{select:{academicSessionId:true}},curriculumCourse:{select:{curriculum:{select:{academicSessionId:true,semesterId:true}}}}}}}}) : [],
    ctx.role === "student" ? ctx.db.courseRegistration.findMany({where:{studentUserId:ctx.userId,status:"APPROVED",OR:periods.filter(p=>p.semesterId).map(p=>({academicSessionId:p.sessionId,semesterId:p.semesterId!}))},select:{academicSessionId:true,semesterId:true,items:{select:{courseId:true}}}}) : [],
  ]);
  const announcements = page.filter(row => {
    if (options.own) return true;
    const target = parseAnnouncementTarget(row.targeting);
    const active = row.academicSessionId === current?.session?.id && (!row.semesterId || row.semesterId === current?.semester?.id);
    const alreadyRead = !active && row.reads.length > 0;
    const historicalCourses = historical.filter(r=>r.academicSessionId===row.academicSessionId && r.semesterId===row.semesterId).flatMap(r=>r.items.map(i=>i.courseId));
    const permittedCourses = active ? courseIds : historicalCourses;
    const permittedAllocations = active ? allocationIds : allocationLabels.filter(a=>a.programmeId === profile?.programmeId && historicalCourses.includes(a.courseId)).map(a=>a.id);
    if (row.authorRole === "faculty" && !target.allocationIds?.some(id=>links.some(l=>l.facultyUserId===row.createdByUserId && l.courseOffering.curriculumCourseId===id && (l.courseOffering.semesterId??l.courseOffering.curriculumCourse.curriculum.semesterId)===row.semesterId && (l.courseOffering.semester?.academicSessionId??l.courseOffering.curriculumCourse.curriculum.academicSessionId)===row.academicSessionId))) return false;
    // A read receipt proves earlier authorized delivery. Otherwise historical course
    // messages need official historical course membership, never today's level alone.
    if (alreadyRead) return true;
    if (target.departmentIds?.length && !target.departmentIds.includes(profile?.departmentId ?? department?.departmentId ?? "")) return false;
    if (target.programmeIds?.length && !(profile?.programmeId ? target.programmeIds.includes(profile.programmeId) : teaching.some(a => a.programmeId && target.programmeIds!.includes(a.programmeId)))) return false;
    if (target.levels?.length && !(profile ? target.levels.includes(profile.level) : teaching.some(a=>target.levels!.includes(a.level)))) return false;
    if (target.courseIds?.length && !permittedCourses.some(id=>target.courseIds!.includes(id))) return false;
    if (target.allocationIds?.length && !permittedAllocations.some(id=>target.allocationIds!.includes(id))) return false;
    return true;
  });
  return { announcements: announcements.map(row=>{const target=parseAnnouncementTarget(row.targeting);return {...row,audienceLabel: target.allocationIds?.length ? allocationLabels.filter(a=>target.allocationIds!.includes(a.id)).map(a=>`${a.course.code} · ${a.programme?.name??"Programme"} · ${a.level} Level`).join("; ") : target.courseIds?.length ? courseLabels.filter(c=>target.courseIds!.includes(c.id)).map(c=>c.code).join(", ") : row.audience === "ALL" ? "Institution-wide" : row.audience};}), nextCursor: rows.length > 50 ? page.at(-1)!.id : null };
}
export async function markAnnouncementRead(ctx: AcademicContext, id: string) {
  // Re-use the exact audience rules, without exposing a private message by guessed ID.
  const row = await ctx.db.academicAnnouncement.findUnique({ where: { id }, select: { id: true } });
  if (!row) throw notFound();
  // Restrict the listing to this ID via cursor-free authorization helper.
  const visible = await canReadAnnouncement(ctx, id);
  if (!visible) throw notFound();
  return ctx.db.academicAnnouncementRead.upsert({ where: { institutionId_announcementId_userId: { institutionId: ctx.institutionId, announcementId: id, userId: ctx.userId } }, create: { announcementId: id, userId: ctx.userId }, update: {} });
}
async function canReadAnnouncement(ctx: AcademicContext, id: string) {
  return (await listAcademicAnnouncements(ctx, { id })).announcements.some(row => row.id === id);
}
