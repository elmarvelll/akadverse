import { randomUUID } from "node:crypto";
import type { AcademicContext } from "../../tenancy/context";
import type { AcademicTransaction } from "../../tenancy/database";
import type { DayOfWeek, Prisma } from "@/generated/prisma-elearning";
import { withAcademicPeriod } from "../../academic-administration/periods.service";
import { assertDapuCapability } from "@/lib/academic/dapu-capabilities";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import type { ImportFile } from "../../courses/tabular-import-file";
import { readAcademicWorkbook, validateMetadata, type ImportIssue } from "./workbook";
import { parseTimetable, type Meeting } from "./timetable-parser";
import { resolveTimetable, type ResolvedMeeting, type ScheduleMappings } from "./timetable-resolution";
import { importSnapshot } from "./snapshot";
import { proposalHash, signPreview, verifyPreview } from "./preview-token";
import { activeOperationPeriod } from "../active-period";
import { notifyInstitutionAcademics } from "../../shared/identity";
const json = (value: unknown): Prisma.InputJsonValue => JSON.parse(JSON.stringify(value));
const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export type ImportProposal = { kind: "TIMETABLE"; meetings: ResolvedMeeting[]; synthetic: boolean };
export type ImportOptions = { confirmedDestination?: boolean; confirmSynthetic?: boolean; legacy?: boolean; mappings?: ScheduleMappings; splits?: Record<string, number[]> };
function timetableOnly(kind: string) { if (kind !== "TIMETABLE") throw badRequest("Academic calendars use PDF or Word document uploads, not spreadsheet imports."); }
async function currentArtifact(db: AcademicTransaction, semesterId: string, kind: string) {
 timetableOnly(kind);
 const [published, entries] = await Promise.all([
  db.timetableVersion.findFirst({ where: { semesterId, kind: "LECTURE", status: "PUBLISHED" }, select: { id: true, updatedAt: true } }),
  db.timetableEntry.findMany({ where: { semesterId, kind: "LECTURE", isApproved: true }, include: { audiences: true, course: { select: { code: true } } }, orderBy: { id: "asc" }, take: 2001 }),
 ]);
 if (entries.length > 2000) throw conflict("The existing timetable exceeds the replacement preview limit.");
 return { revision: proposalHash({ published, entries }), published, entries };
}
function syntheticAllowed(synthetic: boolean, confirmed?: boolean) {
 if (!synthetic) return;
 if (process.env.NODE_ENV === "production") throw badRequest("Synthetic fixtures and TEST dates/venues cannot be imported into production operations.");
 if (!confirmed) throw badRequest("This is a synthetic test fixture. Explicitly confirm use in a local/development institution.");
}
function splitMeetings(meetings: Meeting[], splits: Record<string, number[]> = {}) {
  return meetings.flatMap(meeting => {
    const points = splits[meeting.source];
    if (!points?.length) return [meeting];
    if (meeting.merged || new Set(points).size !== points.length || points.some(point => !Number.isInteger(point) || point <= meeting.startMinutes || point >= meeting.endMinutes || !meeting.boundaries?.includes(point))) throw badRequest(`Invalid split for ${meeting.source}. Split repeated blocks only at declared interval boundaries; merged cells remain one class.`);
    const edges = [meeting.startMinutes, ...[...points].sort((a, b) => a - b), meeting.endMinutes];
    return edges.slice(0, -1).map((start, index) => ({ ...meeting, source: `${meeting.source} part ${index + 1}`, startMinutes: start, endMinutes: edges[index + 1] }));
  });
}
export async function previewAcademicImport(ctx: AcademicContext, kind: string, sessionId: string, semesterId: string, file: ImportFile, options: ImportOptions = {}) {
 assertDapuCapability(ctx, "EDIT_OPERATIONS");timetableOnly(kind);
 const record=(value:unknown)=>!!value&&typeof value==='object'&&!Array.isArray(value);
 const mapping=(value:unknown,test:(v:unknown)=>boolean)=>value===undefined||record(value)&&Object.values(value as object).every(test);
 if(!record(options)||[options.confirmedDestination,options.confirmSynthetic,options.legacy].some(v=>v!==undefined&&typeof v!=='boolean')||!mapping(options.splits,v=>Array.isArray(v)&&v.every(n=>typeof n==='number'&&Number.isFinite(n)))||options.mappings!==undefined&&(!record(options.mappings)||!mapping(options.mappings.courses,v=>typeof v==='string')||!mapping(options.mappings.audiences,v=>Array.isArray(v)&&v.every(id=>typeof id==='string'))))throw badRequest("Invalid import mapping or confirmation options.");
 const [snapshot, workbook, artifact] = await Promise.all([importSnapshot(ctx, sessionId, semesterId), readAcademicWorkbook(file), currentArtifact(ctx.db, semesterId, kind)]);
 validateMetadata(workbook.metadata, { sessionName: snapshot.period.session.name, startYear: snapshot.period.session.startYear, endYear: snapshot.period.session.endYear, semesterName: snapshot.period.semester.name, timeZone: snapshot.period.timeZone }, options.confirmedDestination === true);
 for (const [key, actual] of [["semester starts", snapshot.period.semester.startDate!], ["semester ends", snapshot.period.semester.endDate!]] as const) if (workbook.metadata[key] && workbook.metadata[key] !== actual.toISOString().slice(0, 10)) throw badRequest(`Workbook ${key} differs from the configured semester dates.`);
 const parsed = parseTimetable(workbook, options.legacy);
 const sourceMeetings=splitMeetings(parsed.meetings,options.splits),resolved=resolveTimetable(sourceMeetings,snapshot,options.mappings);
 const issues:ImportIssue[]=[...parsed.issues,...resolved.issues];
 const proposal:ImportProposal={kind:"TIMETABLE",meetings:resolved.meetings,synthetic:/synthetic|test fixture/i.test(workbook.metadata["dataset type"]??"")||parsed.meetings.some(m=>/^TEST-/i.test(m.venue))};
 syntheticAllowed(proposal.synthetic, options.confirmSynthetic);
 const identity = { actor: ctx.userId, institution: ctx.institutionId, session: sessionId, semester: semesterId, revision: snapshot.revision, artifactRevision: artifact.revision, fileHash: workbook.fileHash, proposalHash: proposalHash(proposal), kind:"TIMETABLE" as const };
 const token=issues.some(i=>i.severity==='ERROR')?null:signPreview(identity);
 const before=artifact.entries.map(e=>({courseId:e.courseId,day:e.dayOfWeek,startMinutes:e.startMinutes??Number(e.startTime.slice(0,2))*60+Number(e.startTime.slice(3)),endMinutes:e.endMinutes??Number(e.endTime.slice(0,2))*60+Number(e.endTime.slice(3)),venue:e.venue,audienceIds:e.audiences.map(a=>a.curriculumCourseId).sort(),lecturerUserIds:[...e.lecturerUserIds].sort()}));
 const after=proposal.meetings;
 const key=(row:{courseId:string;day:string;startMinutes:number;audienceIds:string[]})=>JSON.stringify([row.courseId,row.day,row.startMinutes,row.audienceIds]);
 const comparable=(row:{courseId:string;day:string;startMinutes:number;endMinutes:number;venue:string;audienceIds:string[];lecturerUserIds:string[]})=>({courseId:row.courseId,day:row.day,start:row.startMinutes,end:row.endMinutes,venue:row.venue,audiences:row.audienceIds,teachers:row.lecturerUserIds});
 const old=new Map(before.map(row=>[key(row),row])),next=new Map(after.map(row=>[key(row),row]));
 return {proposal,token,artifactRevision:artifact.revision,revision:snapshot.revision,issues,sourceMeetings,destination:{sessionId,semesterId,session:snapshot.period.session.name,semester:snapshot.period.semester.name,timeZone:snapshot.period.timeZone},
 counts:{meetings:after.length,codes:new Set(after.map(m=>m.courseId)).size,allocations:after.reduce((sum,m)=>sum+m.audienceIds.length,0)},
 diff:{added:after.filter(row=>!old.has(key(row))),removed:before.filter(row=>!next.has(key(row))),changed:after.filter(row=>old.has(key(row))&&proposalHash(comparable(old.get(key(row))!))!==proposalHash(comparable(row)))},
 lookups:{courses:snapshot.courses.map(c=>({id:c.id,code:c.code,title:c.title})),programmes:snapshot.programmes,allocations:snapshot.allocations}};
}
async function audit(tx: AcademicTransaction, ctx: AcademicContext, sessionId: string, semesterId: string, kind: string, entityKey: string, action: string, reason: string, before: unknown, after: unknown) {
  if (typeof reason !== "string" || !reason.trim() || reason.length > 2000) throw badRequest("Enter an administrative reason, up to 2,000 characters.");
  await tx.academicOperationChange.create({ data: { academicSessionId: sessionId, semesterId, kind, entityKey, action, reason, actorUserId: ctx.userId, before: json(before), after: json(after) } });
}

export async function confirmAcademicImport(ctx:AcademicContext,input:{sessionId:string;semesterId:string;token:string;proposal:ImportProposal;artifactRevision:string;reason?:string;confirmSynthetic?:boolean}) {
 assertDapuCapability(ctx,"EDIT_OPERATIONS");timetableOnly(input.proposal?.kind);
 if(!input.proposal||JSON.stringify(input.proposal).length>2*1024*1024||input.reason!==undefined&&(typeof input.reason!=="string"||input.reason.length>2000)||input.confirmSynthetic!==undefined&&typeof input.confirmSynthetic!=="boolean")throw badRequest("Enter a valid import proposal and administrative reason.");
 const proposal=input.proposal;syntheticAllowed(proposal.synthetic,input.confirmSynthetic);
 return withAcademicPeriod(ctx,async tx=>{
 const snapshot=await importSnapshot({...ctx,db:tx},input.sessionId,input.semesterId);
 const claims=verifyPreview(input.token,{actor:ctx.userId,institution:ctx.institutionId,session:input.sessionId,semester:input.semesterId,revision:snapshot.revision,artifactRevision:input.artifactRevision,proposalHash:proposalHash(proposal),kind:proposal.kind});
 const existing=await tx.timetableVersion.findFirst({where:{idempotencyKey:claims.nonce}});if(existing)return {id:existing.id,kind:proposal.kind,alreadyConfirmed:true};
 const artifact=await currentArtifact(tx,input.semesterId,proposal.kind);if(artifact.revision!==claims.artifactRevision)throw conflict("The current artifact changed after preview. Preview again before replacing it.");
 const latest=await tx.timetableVersion.aggregate({where:{semesterId:input.semesterId,kind:"LECTURE"},_max:{version:true}});
 const version=await tx.timetableVersion.create({data:{academicSessionId:input.sessionId,semesterId:input.semesterId,version:(latest._max.version??0)+1,status:"DRAFT",idempotencyKey:claims.nonce,sourceFileHash:claims.fileHash,baseRevision:artifact.revision,curriculumRevision:snapshot.revision,isSynthetic:proposal.synthetic,createdByUserId:ctx.userId}});
 const rows=proposal.meetings.map(meeting=>({id:randomUUID(),...meeting}));
 await tx.timetableEntry.createMany({data:rows.map(m=>({id:m.id,academicSessionId:input.sessionId,semesterId:input.semesterId,versionId:version.id,courseId:m.courseId,venue:m.venue,dayOfWeek:m.day as DayOfWeek,startMinutes:m.startMinutes,endMinutes:m.endMinutes,startTime:hhmm(m.startMinutes),endTime:hhmm(m.endMinutes),sourceCell:m.source,lecturerUserIds:m.lecturerUserIds,isApproved:false}))});
 await tx.timetableAudience.createMany({data:rows.flatMap(m=>m.audienceIds.map(curriculumCourseId=>({timetableEntryId:m.id,curriculumCourseId})))});
 await audit(tx,ctx,input.sessionId,input.semesterId,"TIMETABLE",version.id,"IMPORT_DRAFT",input.reason?.trim()||"Timetable import confirmed as draft",null,{version:version.version,meetings:rows.length,fileHash:claims.fileHash});
 return {id:version.id,kind:proposal.kind,alreadyConfirmed:false};
 });
}
export async function publishAcademicImport(ctx:AcademicContext,input:{kind:string;id:string;sessionId:string;semesterId:string;updatedAt:string;reason?:string;confirmSynthetic?:boolean}) {
 assertDapuCapability(ctx,"PUBLISH_OPERATIONS");timetableOnly(input.kind);
 if(input.reason!==undefined&&(typeof input.reason!=="string"||input.reason.length>2000))throw badRequest("Invalid publication request.");
 const result=await withAcademicPeriod(ctx,async tx=>{
 await activeOperationPeriod({...ctx,db:tx},input.sessionId,input.semesterId);
    const version = await tx.timetableVersion.findFirst({ where: { id: input.id, academicSessionId: input.sessionId, semesterId: input.semesterId } });
    if (!version) throw notFound();
    if (version.status === "PUBLISHED") return { row: version, changed: false };
    if (version.status !== "DRAFT" || version.updatedAt.toISOString() !== input.updatedAt) throw conflict("This draft changed or is historical. Refresh before publication.");
    const current = await currentArtifact(tx, input.semesterId, "TIMETABLE");
    if (current.revision !== version.baseRevision) throw conflict("The published timetable changed after this draft was prepared. Preview a replacement again.");
    const entries = await tx.timetableEntry.findMany({ where: { versionId: version.id }, include: { audiences: true } });
    const snapshot = await importSnapshot({ ...ctx, db: tx }, input.sessionId, input.semesterId);
    if (snapshot.revision !== version.curriculumRevision || entries.some(e => e.startMinutes === null || e.endMinutes === null || !e.audiences.length)) throw conflict("The academic context, curriculum or teaching assignments changed after draft creation. Preview again.");
    const checked = resolveTimetable(entries.map(e => ({ day: e.dayOfWeek, building: "", venue: e.venue, code: snapshot.courses.find(c => c.id === e.courseId)?.code ?? "", qualifiers: [], startMinutes: e.startMinutes!, endMinutes: e.endMinutes!, source: e.sourceCell ?? e.id, raw: e.courseId })), snapshot, { audiences: Object.fromEntries(entries.map(e => [e.sourceCell ?? e.id, e.audiences.map(a => a.curriculumCourseId)])) });
    if (!entries.length || checked.issues.some(i => i.severity === "ERROR")) throw conflict("Timetable publication failed current curriculum, audience or conflict validation. Preview again.");
    syntheticAllowed(version.isSynthetic || entries.some(e => /^TEST-/i.test(e.venue)), input.confirmSynthetic);
    await tx.timetableVersion.updateMany({ where: { semesterId: input.semesterId, kind: version.kind, status: "PUBLISHED" }, data: { status: "ARCHIVED" } });
    const legacy = current.entries.filter(e => !e.versionId);
    if (legacy.length) {
      const max = await tx.timetableVersion.aggregate({ where: { semesterId: input.semesterId, kind: version.kind }, _max: { version: true } });
      const archived = await tx.timetableVersion.create({ data: { academicSessionId: input.sessionId, semesterId: input.semesterId, kind: version.kind, version: (max._max.version ?? 0) + 1, status: "ARCHIVED", idempotencyKey: `legacy:${version.id}`, sourceFileHash: "legacy-preserved", createdByUserId: ctx.userId } });
      await tx.timetableEntry.updateMany({ where: { id: { in: legacy.map(e => e.id) } }, data: { versionId: archived.id } });
    }
    await tx.timetableEntry.updateMany({ where: { semesterId: input.semesterId, kind: version.kind, isApproved: true }, data: { isApproved: false } });
    await tx.timetableEntry.updateMany({ where: { versionId: version.id }, data: { isApproved: true } });
    const saved = await tx.timetableVersion.update({ where: { id: version.id }, data: { status: "PUBLISHED", publishedAt: new Date() } });
    await audit(tx, ctx, input.sessionId, input.semesterId, "TIMETABLE", version.id, "PUBLISH", input.reason?.trim()||"Timetable publication confirmed", { publishedVersion: current.published, legacyPreserved: legacy.length }, { version: saved.version, meetings: entries.length });
    return { row: saved, changed: true };
  });
  if (result.changed) await notifyInstitutionAcademics(ctx.institutionId, "ALL", { type: "ACADEMIC_UPDATE", title: "Timetable published", message: "A new academic schedule version is available.", link: "/e-learning/academic-updates" });
  return { id: result.row.id, changed: result.changed };
}

/** Preserve a live publication; administrators edit a separately confirmed replacement draft. */
export async function revisePublishedTimetable(ctx: AcademicContext, input: { id: string; sessionId: string; semesterId: string; expectedUpdatedAt: string; reason: string }) {
  assertDapuCapability(ctx, "EDIT_OPERATIONS");
  textRevisionReason(input.reason);
  return withAcademicPeriod(ctx, async tx => {
    await activeOperationPeriod({ ...ctx, db: tx }, input.sessionId, input.semesterId);
    const source = await tx.timetableVersion.findFirst({ where: { id: input.id, academicSessionId: input.sessionId, semesterId: input.semesterId, status: "PUBLISHED", kind: "LECTURE" } });
    if (!source) throw notFound("Choose the currently published lecture timetable.");
    if (source.updatedAt.toISOString() !== input.expectedUpdatedAt) throw conflict("The publication changed. Refresh before preparing a revision.");
    const [current, snapshot, max, entries] = await Promise.all([
      currentArtifact(tx, input.semesterId, "TIMETABLE"), importSnapshot({ ...ctx, db: tx }, input.sessionId, input.semesterId),
      tx.timetableVersion.aggregate({ where: { semesterId: input.semesterId, kind: source.kind }, _max: { version: true } }),
      tx.timetableEntry.findMany({ where: { versionId: source.id }, include: { audiences: true }, take: 2001 }),
    ]);
    if (!entries.length || entries.length > 2000) throw conflict("Use the import workspace for an empty or oversized timetable.");
    if (current.published?.id !== source.id || current.entries.some(entry => entry.versionId !== source.id)) throw conflict("This publication also has separate manual entries. Use a replacement import to review the complete timetable before replacing it.");
    if (snapshot.revision !== source.curriculumRevision) throw conflict("The curriculum or teaching assignments changed. Use a replacement import to review the new academic context.");
    const draft = await tx.timetableVersion.create({ data: { academicSessionId: input.sessionId, semesterId: input.semesterId, kind: source.kind, version: (max._max.version ?? 0) + 1, status: "DRAFT", idempotencyKey: `revision:${randomUUID()}`, sourceFileHash: source.sourceFileHash, baseRevision: current.revision, curriculumRevision: snapshot.revision, createdByUserId: ctx.userId, isSynthetic: source.isSynthetic } });
    const copies = entries.map(entry => ({ id: randomUUID(), entry }));
    await tx.timetableEntry.createMany({ data: copies.map(({ id, entry }) => ({ id, versionId: draft.id, startMinutes: entry.startMinutes, endMinutes: entry.endMinutes, sourceCell: entry.sourceCell, lecturerUserIds: entry.lecturerUserIds, courseId: entry.courseId, academicSessionId: input.sessionId, semesterId: input.semesterId, dayOfWeek: entry.dayOfWeek, startTime: entry.startTime, endTime: entry.endTime, venue: entry.venue, kind: entry.kind, examinationDate: entry.examinationDate, isApproved: false })) });
    await tx.timetableAudience.createMany({ data: copies.flatMap(({ id, entry }) => entry.audiences.map(audience => ({ timetableEntryId: id, curriculumCourseId: audience.curriculumCourseId }))) });
    await audit(tx, ctx, input.sessionId, input.semesterId, "TIMETABLE", draft.id, "REVISE", input.reason, { publishedVersion: source.id }, { draftVersion: draft.version, meetings: entries.length });
    return draft;
  });
}
function textRevisionReason(reason: string) {
  if (typeof reason !== "string" || !reason.trim() || reason.length > 2000) throw badRequest("Enter an administrative reason of up to 2,000 characters.");
}

export async function editTimetableDraftMeeting(ctx: AcademicContext, input: { id: string; sessionId: string; semesterId: string; expectedUpdatedAt: string; dayOfWeek: string; startTime: string; endTime: string; venue: string; reason: string }) {
  assertDapuCapability(ctx, "EDIT_OPERATIONS");
  textRevisionReason(input.reason);
  if (!["MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY"].includes(input.dayOfWeek)) throw badRequest("Choose a valid weekday.");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.endTime) || input.endTime <= input.startTime) throw badRequest("Use valid ordered 24-hour times.");
  return withAcademicPeriod(ctx, async tx => {
    const snapshot = await importSnapshot({ ...ctx, db: tx }, input.sessionId, input.semesterId);
    const old = await tx.timetableEntry.findFirst({ where: { id: input.id, academicSessionId: input.sessionId, semesterId: input.semesterId }, include: { version: true } });
    if (!old?.version || old.version.status !== "DRAFT" || old.version.kind !== "LECTURE") throw conflict("Only a lecture timetable draft can be edited. Prepare a new draft from the publication first.");
    if (old.updatedAt.toISOString() !== input.expectedUpdatedAt) throw conflict("This meeting changed. Refresh before editing.");
    if (old.version.curriculumRevision !== snapshot.revision) throw conflict("The academic context changed. Prepare a replacement import.");
    const venue = String(input.venue ?? "").trim();
    if (!venue || venue.length > 150) throw badRequest("Enter a venue of up to 150 characters.");
    const entries = await tx.timetableEntry.findMany({ where: { versionId: old.version.id }, include: { audiences: true }, take: 2001 });
    if (entries.length > 2000) throw conflict("Narrow this oversized timetable through the import workflow.");
    const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
    const meetings = entries.map(entry => ({ day: (entry.id === old.id ? input.dayOfWeek : entry.dayOfWeek) as DayOfWeek, building: "", venue: entry.id === old.id ? venue : entry.venue, code: snapshot.courses.find(course => course.id === entry.courseId)?.code ?? "", qualifiers: [], startMinutes: entry.id === old.id ? minutes(input.startTime) : entry.startMinutes!, endMinutes: entry.id === old.id ? minutes(input.endTime) : entry.endMinutes!, source: entry.id, raw: entry.courseId }));
    const checked = resolveTimetable(meetings, snapshot, { audiences: Object.fromEntries(entries.map(entry => [entry.id, entry.audiences.map(a => a.curriculumCourseId)])) });
    const errors = checked.issues.filter(issue => issue.severity === "ERROR");
    if (errors.length) throw conflict(errors.slice(0, 3).map(issue => issue.message).join(" "));
    const saved = await tx.timetableEntry.update({ where: { id: old.id }, data: { dayOfWeek: input.dayOfWeek as DayOfWeek, startTime: input.startTime, endTime: input.endTime, startMinutes: minutes(input.startTime), endMinutes: minutes(input.endTime), venue } });
    await tx.timetableVersion.update({ where: { id: old.version.id }, data: { updatedAt: new Date() } });
    await audit(tx, ctx, input.sessionId, input.semesterId, "TIMETABLE", old.version.id, "EDIT_DRAFT", input.reason, old, saved);
    return saved;
  });
}
