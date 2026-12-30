import '@tests/helpers/env';
import { sweepAcademicTimelineNotifications } from "../notifications";
import { after, before, it } from 'node:test';
import assert from 'node:assert/strict';
import { staffSchool } from '@tests/helpers/staff-fixtures';
import { testTag } from '@tests/helpers/institution-fixtures';
import { elearningDb } from '@/lib/database/elearning';
import { prisma } from '@/lib/database/prisma';
import type { AcademicContext } from '../../tenancy/context';
import { saveCalendar, saveTimeline, actOnTimeline, saveAnnouncement, saveSchedule, publicAcademicUpdates } from '../service';
import { completeSemester } from '../lifecycle';
import { completeAcademicSession } from '../../academic-administration/periods.service';
import { getTimeFrame } from '../../shared/timeframes';
let school:Awaited<ReturnType<typeof staffSchool>>,other:typeof school,ctx:AcademicContext,foreign:AcademicContext;
let sessionId:string,semId:string,futureId:string,courseId:string,student:string,timelineId:string,registrationId:string;
before(async()=>{
 const tag=testTag();school=await staffSchool(tag,'Ops');other=await staffSchool(tag,'Else');ctx={db:school.db,institutionId:school.institution.id,userId:await school.member('dapu','APPROVED'),role:'dapu'};foreign={db:other.db,institutionId:other.institution.id,userId:await other.member('dapu','APPROVED'),role:'dapu'};
 const session=await school.db.academicSession.create({data:{name:'2026/2027',startYear:2026,endYear:2027,isCurrent:true}});sessionId=session.id;
 const sem=await school.db.semester.create({data:{academicSessionId:sessionId,name:'Alpha',sequence:1,startDate:new Date('2026-01-01Z'),endDate:new Date('2026-12-31Z'),isCurrent:true}});semId=sem.id;
 futureId=(await school.db.semester.create({data:{academicSessionId:sessionId,name:'Omega',sequence:2,startDate:new Date('2027-01-01Z'),endDate:new Date('2027-08-01Z')}})).id;
 courseId=(await school.db.course.create({data:{code:'OPS100',title:'Operational Safety',creditUnits:0,departmentId:school.science.id}})).id;
 student=await school.member('student','APPROVED');
 // Existing future records from the former preparation workflow must remain intact.
 await ctx.db.timetableEntry.create({data:{academicSessionId:sessionId,semesterId:futureId,courseId,dayOfWeek:'MONDAY',startTime:'09:00',endTime:'10:00',venue:'Lab',isApproved:true}});
 await ctx.db.academicTimeFrame.create({data:{academicSessionId:sessionId,semesterId:futureId,type:'COURSE_REGISTRATION',startDate:new Date('2027-01-01Z'),endDate:new Date('2027-02-01Z'),state:'SCHEDULED'}});
});
after(async()=>{await Promise.all([prisma.$disconnect(),elearningDb.$disconnect()]);});
const bounds=()=>({start:new Date(Date.now()-3600000).toISOString(),end:new Date(Date.now()+3600000).toISOString()});
it('publishes structured semester calendars, preserves publication while editing a draft, and records versions',async()=>{
 const event={id:'opening',semesterId:semId,title:'Alpha calendar',description:'Active semester',category:'Other',start:'2026-01-01T00:00:00Z',end:'2026-12-31T00:00:00Z',allDay:true,cancelled:false};
 const events=[event,{...event,id:'alpha-only',semesterId:semId,title:'Alpha event'}];
 const cal=await saveCalendar(ctx,{sessionId,semesterId:semId,title:'Official calendar',events,publish:true,reason:'Approved calendar'});
 assert.equal((await publicAcademicUpdates(ctx,'student')).calendar?.title,'Official calendar');
 const draft=await saveCalendar(ctx,{sessionId,semesterId:semId,expectedUpdatedAt:cal.updatedAt.toISOString(),title:'Unpublished revision',events,publish:false,reason:'Prepare revision'});
 assert.equal((await publicAcademicUpdates(ctx,'faculty')).calendar?.title,'Official calendar');assert.equal(draft.version,2);
 await assert.rejects(saveCalendar(ctx,{sessionId,semesterId:semId,expectedUpdatedAt:draft.updatedAt.toISOString(),title:'Bad deletion',events:[],publish:true,reason:'Deletion'}),/Cancel previously published/);
 assert.equal(await ctx.db.academicOperationChange.count({where:{kind:'CALENDAR'}}),2);
});
it('rejects unauthorized and cross-institution modifications and forged document paths',async()=>{
 await assert.rejects(saveCalendar({...ctx,role:'faculty'},{sessionId,title:'Denied',events:[],publish:false,reason:'Denied'}),/Only DAPU/);
 await assert.rejects(saveCalendar(foreign,{sessionId,title:'Denied',events:[],publish:false,reason:'Denied'}));
 await assert.rejects(saveCalendar(ctx,{sessionId,semesterId:semId,title:'Denied',events:[],publish:false,reason:'Denied',documentPath:'academic-calendars/other/session/a.pdf'}),/Invalid document path/);
 assert.equal(await foreign.db.academicCalendar.count(),0);
});
it('keeps unconfigured submissions closed and enforces timeline suspension, extension and reopening',async()=>{
 assert.equal((await getTimeFrame(ctx,'COURSE_REGISTRATION',sessionId,semId)).phase,'NOT_CONFIGURED');
 await assert.rejects(ctx.db.courseRegistration.create({data:{studentUserId:student,academicSessionId:sessionId,semesterId:semId,status:'PENDING_HOD'}}));
 let t=await saveTimeline(ctx,{sessionId,semesterId:semId,type:'COURSE_REGISTRATION',description:'',...bounds(),draft:false,reason:'Open registration'});timelineId=t.id;assert.equal(t.name,'');
 assert.equal((await getTimeFrame(ctx,'COURSE_REGISTRATION',sessionId,semId)).phase,'ACTIVE');
 registrationId=(await ctx.db.courseRegistration.create({data:{studentUserId:student,academicSessionId:sessionId,semesterId:semId,status:'PENDING_HOD'}})).id;
 t=await actOnTimeline(ctx,t.id,'suspend','Review underway',undefined,t.updatedAt.toISOString());assert.equal((await getTimeFrame(ctx,'COURSE_REGISTRATION',sessionId,semId)).phase,'ENDED');
 t=await actOnTimeline(ctx,t.id,'extend','Additional time approved',new Date(Date.now()+7200000).toISOString(),t.updatedAt.toISOString());
 t=await actOnTimeline(ctx,t.id,'reopen','Review complete',undefined,t.updatedAt.toISOString());assert.equal(t.state,'SCHEDULED');
 await assert.rejects(actOnTimeline(foreign,t.id,'close','Foreign modification',undefined,t.updatedAt.toISOString()));
});
it('compares deadlines in UTC even when the database connection uses another timezone',async()=>{
 const another=await school.member('student','APPROVED');
 await elearningDb.$transaction(async tx=>{
  await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'Pacific/Auckland'");
  await tx.courseRegistration.create({data:{institutionId:ctx.institutionId,studentUserId:another,academicSessionId:sessionId,semesterId:semId,status:'PENDING_HOD'}});
 });
});
it('delivers automatic deadline notifications through the shared inbox without duplicating an observed transition',async()=>{
 const before=await prisma.notification.count({where:{userId:student,type:'ACADEMIC_TIMELINE'}});
 await sweepAcademicTimelineNotifications();const after=await prisma.notification.count({where:{userId:student,type:'ACADEMIC_TIMELINE'}});assert.ok(after>before);
 await sweepAcademicTimelineNotifications();assert.equal(await prisma.notification.count({where:{userId:student,type:'ACADEMIC_TIMELINE'}}),after);
 assert.equal(await prisma.notification.count({where:{userId:foreign.userId,type:'ACADEMIC_TIMELINE'}}),0);
});
it('uses a distinct approval timeline and preserves previous pending applications',async()=>{
 await assert.rejects(ctx.db.courseRegistration.update({where:{id:registrationId},data:{status:'APPROVED'}}));
 await saveTimeline(ctx,{sessionId,semesterId:semId,type:'COURSE_REGISTRATION_APPROVAL',name:'Approvals',description:'',audience:'HOD',...bounds(),draft:false,reason:'Review window'});
 const row=await ctx.db.courseRegistration.findUniqueOrThrow({where:{id:registrationId}});assert.equal(row.status,'PENDING_HOD');
 assert.equal((await getTimeFrame({...ctx,role:'faculty'},'COURSE_REGISTRATION_APPROVAL',sessionId,semId)).phase,'ENDED');
 assert.equal((await getTimeFrame({...ctx,role:'hod'},'COURSE_REGISTRATION_APPROVAL',sessionId,semId)).phase,'ACTIVE');
});
it('rejects new future-semester timelines and timetables while preserving existing records',async()=>{
 await assert.rejects(saveTimeline(ctx,{sessionId,semesterId:futureId,type:'COURSE_REGISTRATION',name:'Future registration',description:'',start:'2027-01-01T00:00:00Z',end:'2027-02-01T00:00:00Z',draft:false,reason:'Prepare future'}),/active|read-only/i);
 assert.notEqual((await getTimeFrame(ctx,'COURSE_REGISTRATION',sessionId,futureId)).phase,'ACTIVE');
 await saveAnnouncement(ctx,{sessionId,semesterId:futureId,title:'Future semester',body:'Future information',audience:'ALL',publish:true,reason:'Prepare future'});
 await saveAnnouncement(ctx,{sessionId,title:'Session information',body:'Across semesters',audience:'ALL',publish:true,reason:'Published'});
 await saveAnnouncement(ctx,{sessionId,semesterId:semId,title:'Alpha information',body:'Alpha only',audience:'STUDENT',publish:true,reason:'Published'});
 assert.deepEqual((await publicAcademicUpdates(ctx,'faculty')).announcements.map(n=>n.title),['Session information']);
 const schedule={sessionId,semesterId:futureId,courseId,dayOfWeek:'MONDAY' as const,startTime:'09:00',endTime:'10:00',venue:'Lab',kind:'LECTURE',publish:true,reason:'Prepare future'};
 await assert.rejects(saveSchedule(ctx,schedule),/active|read-only/i);assert.equal(await ctx.db.timetableEntry.count({where:{semesterId:futureId}}),1);
});
it('enforces result submission timelines while preserving closed-period result history',async()=>{
 const result=await ctx.db.result.create({data:{courseId,studentUserId:student,enteredByUserId:ctx.userId,academicSessionId:sessionId,semesterId:semId}});
 await assert.rejects(ctx.db.result.update({where:{id:result.id},data:{status:'SUBMITTED'}}));
 await saveTimeline(ctx,{sessionId,semesterId:semId,type:'RESULT_UPLOAD',name:'Results',description:'',...bounds(),draft:false,reason:'Result submission window',audience:'FACULTY'});
 await ctx.db.result.update({where:{id:result.id},data:{status:'SUBMITTED'}});
});
it('includes approved legacy HOD accounts in faculty communications without notifying another institution',async()=>{
 const head=await school.member('hod','APPROVED');await ctx.db.hodProfile.create({data:{userId:head,departmentId:school.arts.id}});
 await saveAnnouncement(ctx,{sessionId,title:'Faculty communication',body:'For faculty and academic heads',audience:'FACULTY',publish:true,reason:'Notify eligible faculty'});
 assert.equal(await prisma.notification.count({where:{userId:head,title:'Faculty communication'}}),1);
 assert.equal(await prisma.notification.count({where:{userId:foreign.userId,title:'Faculty communication'}}),0);
});
it('saves weekend timetable meetings without optional teaching-day settings',async()=>{
 for(const dayOfWeek of ['SATURDAY','SUNDAY'] as const){const row=await saveSchedule(ctx,{sessionId,semesterId:semId,courseId,dayOfWeek,startTime:'06:00',endTime:'07:00',venue:'Weekend lab',kind:'LECTURE',publish:false,reason:'School timetable'});assert.equal(row.dayOfWeek,dayOfWeek);}
});
it('completes a semester idempotently, preserves calendar, applications and future records, and locks history',async()=>{
 const result=await Promise.all([completeSemester(ctx,semId,'Academic period complete'),completeSemester(ctx,semId,'Repeat request')]);assert.ok(result.every(r=>r.completedAt));
 assert.equal(await ctx.db.academicOperationChange.count({where:{kind:'LIFECYCLE',entityKey:semId}}),1);
 assert.equal((await getTimeFrame(ctx,'COURSE_REGISTRATION',sessionId,semId)).phase,'ENDED');
 await assert.rejects(ctx.db.result.updateMany({where:{semesterId:semId},data:{status:'DRAFT'}}));
 assert.equal((await ctx.db.courseRegistration.findUniqueOrThrow({where:{id:registrationId}})).status,'PENDING_HOD');
 assert.equal((await ctx.db.academicTimeFrame.findUniqueOrThrow({where:{id:timelineId}})).state,'CLOSED');
 assert.equal(await ctx.db.timetableEntry.count({where:{semesterId:futureId,isApproved:true}}),1);
 assert.equal((await publicAcademicUpdates(ctx,'student')).calendar,null);
 assert.ok((await publicAcademicUpdates(ctx,'student',sessionId,semId)).calendar);
 const calendar=await ctx.db.academicCalendar.findFirstOrThrow({where:{academicSessionId:sessionId}});
 await assert.rejects(saveCalendar(ctx,{sessionId,semesterId:semId,expectedUpdatedAt:calendar.updatedAt.toISOString(),title:'Rewrite closed Alpha',events:calendar.events as unknown as import('../rules').CalendarEvent[],publish:true,reason:'Denied historical rewrite'}),/read-only/i);

 assert.deepEqual((await publicAcademicUpdates(ctx,'student')).announcements.map(n=>n.title),['Session information']);
 await assert.rejects(saveTimeline(ctx,{sessionId,semesterId:semId,type:'CHANGE_OF_COURSE',name:'Denied',description:'',...bounds(),draft:false,reason:'Denied'}),/completed|read-only/i);
 await assert.rejects(ctx.db.academicOperationChange.updateMany({where:{kind:'CALENDAR'},data:{reason:'Rewrite history'}}));
});
it('completes sessions without deleting future records and makes the entire calendar historical',async()=>{
 await completeAcademicSession(ctx,sessionId);await completeAcademicSession(ctx,sessionId);
 assert.equal((await publicAcademicUpdates(ctx,'student')).calendar,null);
 assert.ok((await publicAcademicUpdates(ctx,'student',sessionId)).calendar);
 assert.equal(await ctx.db.timetableEntry.count({where:{semesterId:futureId}}),1);
 assert.equal((await ctx.db.academicTimeFrame.findFirstOrThrow({where:{semesterId:futureId}})).state,'CLOSED');
 await assert.rejects(saveAnnouncement(ctx,{sessionId,title:'Denied',body:'Denied',audience:'ALL',publish:true,reason:'Denied'}),/read-only/);
});
