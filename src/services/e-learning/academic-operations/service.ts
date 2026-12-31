import { calendarDocumentExtension } from "./calendar-document-types";
import { validateCalendarAudiences } from "./calendar-audience";
import { isDeepStrictEqual } from "node:util";
import { randomUUID } from 'node:crypto';
import type { AcademicContext, AcademicScope } from '../tenancy/context';
import type { AcademicTransaction } from '../tenancy/database';
import type { Prisma, TimeFrameType, DayOfWeek } from '@/generated/prisma-elearning';
import { assertDapu, withAcademicPeriod } from '../academic-administration/periods.service';
import { badRequest, conflict, notFound } from '@/lib/service-error';
import { eventInput, instant, text, optionalTimelineName, timelineActivityLabel, TIMELINE_TYPES, timelineStatus, timelineTransition, type CalendarEvent } from './rules';
import { notifyInstitutionAcademics } from '../shared/identity';
import { activeOperationPeriod } from './active-period';
import { assertDapuCapability } from '@/lib/academic/dapu-capabilities';
import { localMidnight, nextDate } from './imports/calendar-parser';
const json=(v:unknown):Prisma.InputJsonValue=>JSON.parse(JSON.stringify(v));
export async function editablePeriod(tx:AcademicTransaction,sessionId:string,semesterId?:string|null){
 const session=await tx.academicSession.findUnique({where:{id:sessionId},include:{semesters:true}});
 if(!session)throw notFound('Session not found.');
 if(session.completedAt||!session.isActive)throw conflict('Completed or unavailable academic sessions are read-only.');
 const semester=semesterId?session.semesters.find(s=>s.id===semesterId):null;
 if(semesterId&&!semester)throw notFound('Semester not found in this session.');
 if(semester?.completedAt)throw conflict('This semester is completed and read-only.');
 return {session,semester};
}
async function change(tx:AcademicTransaction,ctx:AcademicContext,sessionId:string,semesterId:string|null,kind:string,entityKey:string,action:string,reason:string,before:unknown,after:unknown){
 await tx.academicOperationChange.create({data:{academicSessionId:sessionId,semesterId,kind,entityKey,action,reason:text(reason,'Reason',2000),actorUserId:ctx.userId,before:json(before),after:json(after)}});
}
async function notify(ctx:AcademicContext,title:string,message:string,audience='ALL'){
 const recipients=audience==='HOD'?(await ctx.db.hodProfile.findMany({select:{userId:true}})).map(h=>h.userId):undefined;
 await notifyInstitutionAcademics(ctx.institutionId,audience,{type:'ACADEMIC_UPDATE',title,message,link:'/e-learning/academic-updates'},recipients);
}
export async function saveCalendar(ctx:AcademicContext,input:{sessionId:string;semesterId?:string;expectedUpdatedAt?:string;title:string;events:CalendarEvent[];publish:boolean;reason:string;documentPath?:string;documentName?:string}){
 assertDapu(ctx);
 assertDapuCapability(ctx,input.publish?'PUBLISH_OPERATIONS':'EDIT_OPERATIONS');
 if(input.documentPath){ const { verifyCalendarDocument }=await import('./documents'); await verifyCalendarDocument(ctx,input.sessionId,input.semesterId??'',input.documentPath); }
 const result=await withAcademicPeriod(ctx,async tx=>{
  const {session,semester}=await activeOperationPeriod({...ctx,db:tx},input.sessionId,input.semesterId??'');
  const old=await tx.academicCalendar.findFirst({where:{academicSessionId:input.sessionId,semesterId:semester.id}});
  if(input.publish&&process.env.NODE_ENV==='production'&&(old?.isSynthetic||Array.isArray(input.events)&&input.events.some(e=>e.dateStatus==='TEST')))throw badRequest('Synthetic calendar data cannot be published into production operations.');
  if(old&&old.updatedAt.toISOString()!==input.expectedUpdatedAt)throw conflict('The calendar changed. Refresh before saving.');
  if(!Array.isArray(input.events)||input.events.length>1000)throw badRequest('A calendar supports up to 1000 events.');
  const events=input.events.map(e=>eventInput(e,session.semesters.map(s=>s.id)));
  if(events.some(e=>e.semesterId!==semester.id||e.start.slice(0,10)<semester.startDate!.toISOString().slice(0,10)||e.end.slice(0,10)>semester.endDate!.toISOString().slice(0,10)))throw badRequest('All calendar events must belong to the active semester and fall within its configured dates.');
  await validateCalendarAudiences({db:tx},events);
  if(new Set(events.map(e=>e.id)).size!==events.length)throw badRequest('Duplicate event identifiers.');
  // Published events cannot disappear: retain them as cancelled events, with an audit snapshot.
  if(old?.publishedAt){const previous=old.events as unknown as CalendarEvent[];if(previous.some(e=>!events.some(n=>n.id===e.id)))throw badRequest('Cancel previously published events instead of deleting them.');}
  for(const event of events){if(event.semesterId&&session.semesters.find(s=>s.id===event.semesterId)?.completedAt&&!(old?.events as unknown as CalendarEvent[]|undefined)?.some(prior=>isDeepStrictEqual(prior,event)))throw conflict('Events belonging to completed semesters are read-only.');}
  if(old){for(const prior of old.events as unknown as CalendarEvent[]){if(prior.semesterId&&session.semesters.find(s=>s.id===prior.semesterId)?.completedAt){const next=events.find(e=>e.id===prior.id);if(!isDeepStrictEqual(prior,next))throw conflict('Events belonging to completed semesters are read-only.');}}}
  const data={importKey:null,title:text(input.title,'Calendar title',200),events:json(events),status:input.publish?'PUBLISHED':'DRAFT',version:(old?.version??0)+1,publishedAt:input.publish?new Date():old?.publishedAt};
  const document=input.documentPath?{documentPath:input.documentPath,documentName:input.documentName}:{};
  if(input.documentPath&&!input.documentPath.startsWith(`academic-calendars/${ctx.institutionId}/${input.sessionId}/`))throw badRequest('Invalid calendar document.');
  const saved=old?await tx.academicCalendar.update({where:{id:old.id},data:{...data,...document}}):await tx.academicCalendar.create({data:{...data,...document,academicSessionId:input.sessionId,semesterId:semester.id,createdByUserId:ctx.userId}});
  await change(tx,ctx,input.sessionId,semester.id,'CALENDAR',saved.id,input.publish?'PUBLISH':'SAVE',input.reason,old,saved);
  return saved;
 });
 if(input.publish)await notify(ctx,'Academic calendar published',`${result.title} · version ${result.version}`);
 return result;
}
export async function saveTimeline(ctx:AcademicContext,input:{id?:string;sessionId:string;semesterId:string;type:string;name?:string;description:string;start:string;end:string;draft:boolean;reason:string;expectedUpdatedAt?:string;audience?:string}){
 assertDapu(ctx);assertDapuCapability(ctx,input.draft?'EDIT_OPERATIONS':'PUBLISH_OPERATIONS');if(!(TIMELINE_TYPES as readonly string[]).includes(input.type))throw badRequest('Choose a supported academic activity.');
 const audience=input.audience||'ALL';
 const roles=input.type==='COURSE_REGISTRATION_APPROVAL'?['ALL','FACULTY','HOD']:input.type==='RESULT_UPLOAD'?['ALL','FACULTY']:['ALL','STUDENT'];
 if(!roles.includes(audience))throw badRequest('Choose an audience appropriate to this academic activity.');
 const startDate=instant(input.start),endDate=instant(input.end);if(endDate<=startDate)throw badRequest('The closing time must follow the opening time.');
 return withAcademicPeriod(ctx,async tx=>{
  const {semester,timeZone}=await activeOperationPeriod({...ctx,db:tx},input.sessionId,input.semesterId);
  if(startDate<localMidnight(semester.startDate!.toISOString().slice(0,10),timeZone)||endDate>localMidnight(nextDate(semester.endDate!.toISOString().slice(0,10)),timeZone))throw badRequest('Operation windows must fall within the active semester.');
  const old=await tx.academicTimeFrame.findUnique({where:{type_academicSessionId_semesterId:{type:input.type as TimeFrameType,academicSessionId:input.sessionId,semesterId:input.semesterId}}});
  if(old&&(input.id!==old.id||input.expectedUpdatedAt!==old.updatedAt.toISOString()))throw conflict('This activity already has a timeline. Use its actions or refresh.');
  if(old&&(old.startDate<=new Date()||['CANCELLED','CLOSED'].includes(old.state)))throw conflict('Use extend, close, suspend or reopen to change an existing timeline.');
  const data={audience,name:optionalTimelineName(input.name),description:input.description.slice(0,4000),startDate,endDate,state:input.draft?'DRAFT':'SCHEDULED'};
  const row=old?await tx.academicTimeFrame.update({where:{id:old.id},data}):await tx.academicTimeFrame.create({data:{...data,type:input.type as TimeFrameType,academicSessionId:input.sessionId,semesterId:semester!.id}});
  await change(tx,ctx,input.sessionId,input.semesterId,'TIMELINE',row.id,'CONFIGURE',input.reason,old,row);return row;
 });
}
export async function actOnTimeline(ctx:AcademicContext,id:string,action:string,reason:string,end?:string,expectedUpdatedAt?:string){
 assertDapu(ctx);assertDapuCapability(ctx,'PUBLISH_OPERATIONS');const row=await withAcademicPeriod(ctx,async tx=>{
  const old=await tx.academicTimeFrame.findUnique({where:{id}});if(!old)throw notFound();
  const period=await activeOperationPeriod({...ctx,db:tx},old.academicSessionId,old.semesterId);
  if(end&&instant(end)>localMidnight(nextDate(period.semester.endDate!.toISOString().slice(0,10)),period.timeZone))throw badRequest('The deadline cannot extend beyond the active semester.');
  if(old.updatedAt.toISOString()!==expectedUpdatedAt)throw conflict('Timeline changed. Refresh before continuing.');
  const data=timelineTransition(old,action,end?instant(end):null,reason);
  const saved=await tx.academicTimeFrame.update({where:{id},data:{...data,notificationPhase:''}});await change(tx,ctx,old.academicSessionId,old.semesterId,'TIMELINE',id,action,reason,old,saved);return saved;
 });await notify(ctx,`Academic timeline ${action}`,`${timelineActivityLabel(row.type)}${row.name?` · ${row.name}`:''}: ${reason}`,row.audience);return row;
}
export async function saveAnnouncement(ctx:AcademicContext,input:{id?:string;sessionId:string;semesterId?:string;title:string;body:string;audience:string;publish:boolean;expiresAt?:string;reason:string;expectedUpdatedAt?:string;archive?:boolean}){
 assertDapu(ctx);assertDapuCapability(ctx,input.publish||input.archive?'PUBLISH_OPERATIONS':'EDIT_OPERATIONS');if(!['ALL','STUDENT','FACULTY','HOD','DAPU'].includes(input.audience))throw badRequest('Choose an audience.');
 const saved=await withAcademicPeriod(ctx,async tx=>{
  await editablePeriod(tx,input.sessionId,input.semesterId);
  const old=input.id?await tx.academicAnnouncement.findUnique({where:{id:input.id}}):null;
  if(input.id&&!old)throw notFound();if(old&&(old.updatedAt.toISOString()!==input.expectedUpdatedAt||old.academicSessionId!==input.sessionId||old.semesterId!==(input.semesterId||null)))throw conflict('Announcement changed or academic scope differs. Refresh.');
  const data={title:text(input.title,'Title',200),body:text(input.body,'Announcement',12000),audience:input.audience,status:input.archive?'ARCHIVED':input.publish?'PUBLISHED':'DRAFT',expiresAt:input.expiresAt?instant(input.expiresAt):null,publishedAt:input.publish?new Date():old?.publishedAt};
  if(data.expiresAt&&data.expiresAt<=new Date()&&!input.archive)throw badRequest('Expiry must be in the future.');
  const row=old?await tx.academicAnnouncement.update({where:{id:old.id},data}):await tx.academicAnnouncement.create({data:{...data,academicSessionId:input.sessionId,semesterId:input.semesterId||null,createdByUserId:ctx.userId}});
  await change(tx,ctx,input.sessionId,input.semesterId||null,'ANNOUNCEMENT',row.id,input.archive?'ARCHIVE':input.publish?'PUBLISH':'SAVE',input.reason,old,row);return row;
 });if(input.publish&&!input.archive)await notify(ctx,saved.title,saved.body.slice(0,1000),saved.audience);return saved;
}
export async function saveSchedule(ctx:AcademicContext,input:{id?:string;sessionId:string;semesterId:string;courseId:string;dayOfWeek:DayOfWeek;startTime:string;endTime:string;venue:string;kind:string;examinationDate?:string;publish:boolean;reason:string;expectedUpdatedAt?:string}){
 assertDapu(ctx);assertDapuCapability(ctx,input.publish?'PUBLISH_OPERATIONS':'EDIT_OPERATIONS');if(!['LECTURE','EXAMINATION'].includes(input.kind)||!['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].includes(input.dayOfWeek))throw badRequest('Invalid timetable type or day.');
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.endTime)||input.endTime<=input.startTime)throw badRequest('Use valid ordered 24-hour times.');
 const result=await withAcademicPeriod(ctx,async tx=>{
  const {semester}=await activeOperationPeriod({...ctx,db:tx},input.sessionId,input.semesterId);
  const course=await tx.course.findUnique({where:{id:input.courseId}});if(!course?.isActive)throw badRequest('Choose an active institutional course.');
  const examinationDate=input.kind==='EXAMINATION'?instant(`${input.examinationDate}T00:00:00Z`):null;
  if(examinationDate&&(!semester?.startDate||!semester.endDate||examinationDate<semester.startDate||examinationDate>semester.endDate))throw badRequest('Examination date must be inside the configured semester.');
  if(examinationDate&&['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][examinationDate.getUTCDay()]!==input.dayOfWeek)throw badRequest('Examination day must match its date.');
  const old=input.id?await tx.timetableEntry.findUnique({where:{id:input.id}}):null;
  if(old?.versionId)throw conflict('Imported meetings belong to a timetable version. Replace them through the versioned import workflow.');
  if(input.id&&!old)throw notFound();if(old&&(old.updatedAt.toISOString()!==input.expectedUpdatedAt||old.semesterId!==input.semesterId||old.academicSessionId!==input.sessionId))throw conflict('Timetable entry changed. Refresh.');
  const data={courseId:course.id,dayOfWeek:input.dayOfWeek,startTime:input.startTime,endTime:input.endTime,venue:text(input.venue,'Venue',150),kind:input.kind,examinationDate,isApproved:input.publish};
  const clashes=await tx.timetableEntry.findMany({where:{semesterId:input.semesterId,kind:input.kind,OR:[{versionId:null},{version:{status:'PUBLISHED'}}],id:{not:old?.id??''},dayOfWeek:input.dayOfWeek,...(examinationDate?{examinationDate}:{}),startTime:{lt:input.endTime},endTime:{gt:input.startTime}}});
  if(clashes.some(c=>c.courseId===course.id))throw conflict('This entry overlaps the same course.');
  if(clashes.length){
   const candidateIds=[...new Set([course.id,...clashes.map(c=>c.courseId)])];
   const teaching=await tx.courseAssignment.findMany({where:{academicSessionId:input.sessionId,semesterId:input.semesterId,courseId:{in:candidateIds}},select:{courseId:true,facultyUserId:true}});
   const offerings=await tx.courseOffering.findMany({where:{semesterId:input.semesterId,curriculumCourse:{courseId:{in:candidateIds}}},include:{curriculumCourse:{select:{courseId:true}},lecturers:{select:{facultyUserId:true}}}});
   teaching.push(...offerings.flatMap(o=>o.lecturers.map(l=>({courseId:o.curriculumCourse.courseId,facultyUserId:l.facultyUserId}))));
   const myTeachers=new Set(teaching.filter(t=>t.courseId===course.id).map(t=>t.facultyUserId));
   if(teaching.some(t=>t.courseId!==course.id&&myTeachers.has(t.facultyUserId)))throw conflict('The assigned lecturer has an overlapping timetable entry.');
   const allocations=await tx.curriculumCourse.findMany({where:{courseId:{in:candidateIds},isActive:true,curriculum:{assignments:{some:{academicSessionId:input.sessionId}}},semesterSlotId:semester!.semesterSlotId??''},select:{courseId:true,programmeId:true,level:true}});
   const cohorts=new Set(allocations.filter(a=>a.courseId===course.id).map(a=>`${a.programmeId}:${a.level}`));
   if(allocations.some(a=>a.courseId!==course.id&&cohorts.has(`${a.programmeId}:${a.level}`)))throw conflict('The programme and level already have an overlapping timetable entry.');
  }
  const row=old?await tx.timetableEntry.update({where:{id:old.id},data}):await tx.timetableEntry.create({data:{...data,academicSessionId:input.sessionId,semesterId:input.semesterId}});
  await change(tx,ctx,input.sessionId,input.semesterId,'TIMETABLE',row.id,input.publish?'PUBLISH':'SAVE',input.reason,old,row);return row;
 });if(input.publish)await notify(ctx,'Timetable published','An academic timetable entry has been published.');return result;
}
export async function publicAcademicUpdates(scope:AcademicScope,role:string,sessionId?:string,semesterId?:string){
 const session=sessionId?await scope.db.academicSession.findUnique({where:{id:sessionId}}):await scope.db.academicSession.findFirst({where:{isCurrent:true,isActive:true,completedAt:null}});
 if(!session)return {session:null,calendar:null,announcements:[]};
 const semester=await scope.db.semester.findFirst({where:{academicSessionId:session.id,...(semesterId?{id:semesterId}:sessionId?{}:{isCurrent:true,isActive:true,completedAt:null})},orderBy:[{isCurrent:'desc'},{sequence:'asc'}]});
 const [calendar,announcements]=await Promise.all([
  scope.db.academicCalendar.findFirst({where:{academicSessionId:session.id,OR:[{semesterId:semester?.id??'__none__'},{semesterId:null}]},orderBy:{semesterId:{sort:'desc',nulls:'last'}}}),
  scope.db.academicAnnouncement.findMany({where:{academicSessionId:session.id,status:sessionId?{in:['PUBLISHED','ARCHIVED']}:'PUBLISHED',publishedAt:{not:null},audience:{in:['ALL',role.toUpperCase(),...(role==='hod'?['FACULTY']:[])]},AND:[...(sessionId?[]:[{OR:[{expiresAt:null},{expiresAt:{gt:new Date()}}]},{OR:[{semesterId:null},...(semester?[{semesterId:semester.id}]:[])]}])]},orderBy:{publishedAt:'desc'},take:100})
 ]);
 let visible=calendar;
 if(calendar?.status==='DRAFT'){
  const published=await scope.db.academicOperationChange.findFirst({where:{entityKey:calendar.id,kind:'CALENDAR',action:'PUBLISH'},orderBy:{createdAt:'desc'}});
  visible=published?.after as unknown as typeof calendar ?? null;
  if(!visible&&calendar.semesterId) visible=await scope.db.academicCalendar.findFirst({where:{academicSessionId:session.id,semesterId:null,status:'PUBLISHED'}});
 }
 return {session,calendar:visible,announcements};
}
export { timelineStatus, randomUUID };

export async function saveCalendarDocument(ctx:AcademicContext,input:{sessionId:string;semesterId:string;expectedUpdatedAt?:string;title:string;publish:boolean;reason?:string;documentPath?:string;documentName?:string}) {
 assertDapu(ctx);assertDapuCapability(ctx,input.publish?'PUBLISH_OPERATIONS':'EDIT_OPERATIONS');
 if(input.documentPath&&calendarDocumentExtension(input.documentName??'')!==calendarDocumentExtension(input.documentPath))throw badRequest('The calendar filename must match the uploaded document format.');
 if(input.documentPath){const {verifyCalendarDocument}=await import('./documents');await verifyCalendarDocument(ctx,input.sessionId,input.semesterId,input.documentPath);}
 const saved=await withAcademicPeriod(ctx,async tx=>{
  await activeOperationPeriod({...ctx,db:tx},input.sessionId,input.semesterId);
  const old=await tx.academicCalendar.findFirst({where:{academicSessionId:input.sessionId,semesterId:input.semesterId}});
  if(old&&old.updatedAt.toISOString()!==input.expectedUpdatedAt)throw conflict('The calendar changed. Refresh before saving.');
  if(!input.documentPath&&!old?.documentPath)throw badRequest('Upload a PDF or Word calendar document first.');
  const data={title:text(input.title,'Calendar title',200),status:input.publish?'PUBLISHED':'DRAFT',version:(old?.version??0)+1,importKey:null,publishedAt:input.publish?new Date():old?.publishedAt,...(input.documentPath?{documentPath:input.documentPath,documentName:text(input.documentName,'Document name',200)}:{})};
  const row=old?await tx.academicCalendar.update({where:{id:old.id},data}):await tx.academicCalendar.create({data:{...data,academicSessionId:input.sessionId,semesterId:input.semesterId,createdByUserId:ctx.userId,events:[]}});
  await change(tx,ctx,input.sessionId,input.semesterId,'CALENDAR',row.id,input.publish?'PUBLISH':'SAVE',input.reason?.trim()||(input.publish?'Calendar document publication confirmed':'Calendar document save confirmed'),old,row);
  return row;
 });
 if(input.publish)await notify(ctx,'Academic calendar published',`${saved.title} · version ${saved.version}`);
 return saved;
}
