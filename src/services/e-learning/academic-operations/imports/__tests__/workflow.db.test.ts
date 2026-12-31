import '@tests/helpers/env';
import { before, after, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { staffSchool } from '@tests/helpers/staff-fixtures';
import { testTag } from '@tests/helpers/institution-fixtures';
import { prisma } from '@/lib/database/prisma';
import { elearningDb } from '@/lib/database/elearning';
import type { AcademicContext } from '../../../tenancy/context';
import { allocationType } from '../../../courses/curriculum-management.service';
import { readImportTable } from '../../../courses/tabular-import-file';
import { previewAcademicImport, confirmAcademicImport, publishAcademicImport, revisePublishedTimetable, editTimetableDraftMeeting } from '../service';
import { publishedTimetable } from "../../published-timetable";
import { activeOperationPeriod } from '../../active-period';
let school:Awaited<ReturnType<typeof staffSchool>>,ctx:AcademicContext,foreign:AcademicContext,sessionId:string,semesterId:string,omegaId:string;
const workbook=async(type:string,semester='Alpha')=>{const name=`AkadVerse_${type}_${semester}_2026-2027.xlsx`;return new File([await readFile(`tests/fixtures/dapu/${name}`)],name);};
const options={confirmedDestination:true,confirmSynthetic:true};
before(async()=>{
 school=await staffSchool(testTag(),'Imports');const other=await staffSchool(testTag(),'OtherImports');ctx={institutionId:school.institution.id,userId:await school.member('dapu','APPROVED'),role:'dapu',db:school.db};foreign={institutionId:other.institution.id,userId:await other.member('dapu','APPROVED'),role:'dapu',db:other.db};
 await ctx.db.$executeRaw`UPDATE "AcademicWorkspace" SET "timeZone" = 'Africa/Lagos' WHERE "institutionId" = ${ctx.institutionId}`;
 const session=await ctx.db.academicSession.create({data:{name:'2026/2027',startYear:2026,endYear:2027,isCurrent:true,isActive:true}});sessionId=session.id;
 const alphaSlot=await ctx.db.semesterSlot.create({data:{name:'Alpha',sequence:1}}),omegaSlot=await ctx.db.semesterSlot.create({data:{name:'Omega',sequence:2}});
 semesterId=(await ctx.db.semester.create({data:{name:'Alpha',sequence:1,academicSessionId:sessionId,semesterSlotId:alphaSlot.id,isCurrent:true,isActive:true,startDate:new Date('2026-10-04Z'),endDate:new Date('2027-04-18Z')}})).id;
 omegaId=(await ctx.db.semester.create({data:{name:'Omega',sequence:2,academicSessionId:sessionId,semesterSlotId:omegaSlot.id,startDate:new Date('2027-04-25Z'),endDate:new Date('2027-09-05Z')}})).id;
 const headers=['course code','course title','credit units','owning department','programme','level','semester','course type'];const rows=(await readImportTable(new File([await readFile('tests/fixtures/dapu/curriculum.csv')],'curriculum.csv'),headers,{recordName:'allocation'})).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r.cells[i]])));
 // This isolated fixture institution contains exactly the six programmes in the supplied curriculum.
 await ctx.db.programme.delete({where:{id:school.programme.id}});
 const programmes=[...new Set(rows.map(r=>r.programme))].map((name,i)=>({id:randomUUID(),name,code:`ENG${i}`,departmentId:school.science.id,durationYears:5}));await ctx.db.programme.createMany({data:programmes});
 const codes=[...new Map(rows.map(r=>[r['course code'],r])).values()].map(r=>({id:randomUUID(),code:r['course code'],title:r['course title'],creditUnits:Number(r['credit units']),departmentId:school.science.id}));await ctx.db.course.createMany({data:codes});
 const curriculum=await ctx.db.curriculum.create({data:{name:'Fixture curriculum',status:'PUBLISHED',publishedAt:new Date(),createdByUserId:ctx.userId}});
 await ctx.db.curriculumCourse.createMany({data:rows.map(r=>({curriculumId:curriculum.id,courseId:codes.find(c=>c.code===r['course code'])!.id,programmeId:programmes.find(p=>p.name===r.programme)!.id,semesterSlotId:r.semester==='Alpha'?alphaSlot.id:omegaSlot.id,level:Number(r.level),creditUnits:Number(r['credit units']),courseType:allocationType(r['course type'])}))});
 await ctx.db.curriculumAssignment.createMany({data:[100,200,300,400,500].map(level=>({academicSessionId:sessionId,curriculumId:curriculum.id,level,assignedByUserId:ctx.userId}))});
});
after(async()=>{await Promise.all([prisma.$disconnect(),elearningDb.$disconnect()]);});
it('previews all Alpha data without writes and confirms once under concurrent retries',async()=>{
 const before=await ctx.db.timetableEntry.count();const preview=await previewAcademicImport(ctx,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options);
 assert.deepEqual(preview.issues.filter(i=>i.severity==='ERROR'),[]);assert.equal(preview.counts.meetings,153);assert.equal(preview.counts.allocations,294);assert.equal(await ctx.db.timetableEntry.count(),before);assert.ok(preview.token);
 const input={sessionId,semesterId,token:preview.token!,proposal:preview.proposal,artifactRevision:preview.artifactRevision,confirmSynthetic:true};
 const results=await Promise.all([confirmAcademicImport(ctx,input),confirmAcademicImport(ctx,input)]);assert.equal(results[0].id,results[1].id);assert.equal(await ctx.db.timetableEntry.count(),153);assert.equal(await ctx.db.timetableAudience.count(),294);assert.equal(await ctx.db.timetableEntry.count({where:{isApproved:true}}),0);
 const version=await ctx.db.timetableVersion.findUniqueOrThrow({where:{id:results[0].id}});
 await publishAcademicImport(ctx,{kind:'TIMETABLE',id:version.id,sessionId,semesterId,updatedAt:version.updatedAt.toISOString(),confirmSynthetic:true});assert.equal(await ctx.db.timetableEntry.count({where:{isApproved:true}}),153);
});
it('shows students only published meetings from their approved registration',async()=>{
 const student=await school.member('student','APPROVED'),unregistered=await school.member('student','APPROVED');
 const allocation=await ctx.db.curriculumCourse.findFirstOrThrow({where:{semesterSlot:{name:'Alpha'}},include:{programme:true}});
 for(const userId of [student,unregistered])await ctx.db.studentProfile.create({data:{userId,departmentId:school.science.id,programmeId:allocation.programmeId!,level:allocation.level,admissionSessionId:sessionId}});
 const window=await ctx.db.academicTimeFrame.create({data:{academicSessionId:sessionId,semesterId,type:'COURSE_REGISTRATION',startDate:new Date(Date.now()-60000),endDate:new Date(Date.now()+60000)}});
 try{await ctx.db.courseRegistration.create({data:{studentUserId:student,academicSessionId:sessionId,semesterId,status:'APPROVED',items:{create:{courseId:allocation.courseId}}}});}finally{await ctx.db.academicTimeFrame.delete({where:{id:window.id}});}
 const rows=await publishedTimetable({...ctx,userId:student,role:'student'},sessionId,semesterId);assert.ok(rows.length);assert.ok(rows.every(row=>row.courseId===allocation.courseId&&row.isApproved));assert.deepEqual(await publishedTimetable({...ctx,userId:unregistered,role:'student'},sessionId,semesterId),[]);
});
it('rejects tampering, cross-tenant destination, inactive semester and least-privilege violations',async()=>{
 await assert.rejects(previewAcademicImport(foreign,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options));
 await assert.rejects(previewAcademicImport({...ctx,delegated:true,capabilities:['VIEW']},'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options));
 await assert.rejects(previewAcademicImport(ctx,'TIMETABLE',sessionId,omegaId,await workbook('Timetable','Omega'),options),/active/i);
 const preview=await previewAcademicImport(ctx,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options);await assert.rejects(confirmAcademicImport(ctx,{sessionId,semesterId,token:preview.token!,proposal:{...preview.proposal,synthetic:false},artifactRevision:preview.artifactRevision,reason:'Tampered'}),/changed|preview/i);
});
it('preserves timetable history and rejects competing publication from stale base revision',async()=>{
 const a=await previewAcademicImport(ctx,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options),b=await previewAcademicImport(ctx,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options);
 assert.equal(a.diff.added.length,0);assert.equal(a.diff.removed.length,0);assert.equal(a.diff.changed.length,0);
 const rows=await Promise.all([a,b].map(p=>confirmAcademicImport(ctx,{sessionId,semesterId,token:p.token!,proposal:p.proposal,artifactRevision:p.artifactRevision,reason:'Replacement fixture',confirmSynthetic:true})));
 const first=await ctx.db.timetableVersion.findUniqueOrThrow({where:{id:rows[0].id}}),second=await ctx.db.timetableVersion.findUniqueOrThrow({where:{id:rows[1].id}});
 await publishAcademicImport(ctx,{kind:'TIMETABLE',id:first.id,sessionId,semesterId,updatedAt:first.updatedAt.toISOString(),reason:'Replace reviewed publication',confirmSynthetic:true});
 await assert.rejects(publishAcademicImport(ctx,{kind:'TIMETABLE',id:second.id,sessionId,semesterId,updatedAt:second.updatedAt.toISOString(),reason:'Competing stale publication',confirmSynthetic:true}),/changed|preview/i);
 assert.equal(await ctx.db.timetableVersion.count({where:{status:'PUBLISHED'}}),1);assert.equal(await ctx.db.timetableVersion.count({where:{status:'ARCHIVED'}}),1);assert.equal(await ctx.db.timetableEntry.count(),459);
});
it('edits a published timetable through an isolated draft, rejects stale and overlapping edits, and republishes with history',async()=>{
 const published=await ctx.db.timetableVersion.findFirstOrThrow({where:{status:'PUBLISHED'}});
 const common={sessionId,semesterId,expectedUpdatedAt:published.updatedAt.toISOString(),reason:'Review timetable correction'};
 await assert.rejects(revisePublishedTimetable(foreign,{...common,id:published.id}));
 await assert.rejects(revisePublishedTimetable({...ctx,delegated:true,capabilities:['VIEW']},{...common,id:published.id}));
 const original=await ctx.db.timetableEntry.findFirstOrThrow({where:{versionId:published.id}});
 const manual=await ctx.db.timetableEntry.create({data:{academicSessionId:sessionId,semesterId,courseId:original.courseId,dayOfWeek:'MONDAY',startTime:'01:00',endTime:'02:00',venue:'Separate manual entry',isApproved:true}});
 await assert.rejects(revisePublishedTimetable(ctx,{...common,id:published.id}),/manual entries/i);
 await ctx.db.timetableEntry.delete({where:{id:manual.id}});
 const draft=await revisePublishedTimetable(ctx,{...common,id:published.id});
 assert.equal(draft.status,'DRAFT');assert.equal(await ctx.db.timetableEntry.count({where:{versionId:draft.id}}),153);
 assert.equal(await ctx.db.timetableEntry.count({where:{versionId:published.id,isApproved:true}}),153);
 const entries=await ctx.db.timetableEntry.findMany({where:{versionId:draft.id},include:{audiences:{include:{curriculumCourse:{select:{programmeId:true,level:true,courseType:true}}}}},orderBy:{id:'asc'}});
 // Only two compulsory courses of one cohort are refused at the same time; electives are a warning.
 const cohorts=(e:(typeof entries)[number])=>e.audiences.filter(a=>['CORE','COMPULSORY'].includes(a.curriculumCourse.courseType)).map(a=>`${a.curriculumCourse.programmeId}:${a.curriculumCourse.level}`);
 const clashing=(e:(typeof entries)[number])=>entries.find(o=>o.id!==e.id&&o.courseId!==e.courseId&&cohorts(o).some(c=>cohorts(e).includes(c)));
 const entry=entries.find(clashing)!;assert.ok(entry,'The fixture needs two compulsory meetings of one cohort');
 const edit={...common,id:entry.id,expectedUpdatedAt:entry.updatedAt.toISOString(),dayOfWeek:entry.dayOfWeek,startTime:entry.startTime,endTime:entry.endTime,venue:entry.venue};
 await assert.rejects(editTimetableDraftMeeting(ctx,{...edit,dayOfWeek:'INVALID'}),/weekday/i);
 await assert.rejects(editTimetableDraftMeeting(ctx,{...edit,expectedUpdatedAt:'stale'}),/changed/i);
 const another=clashing(entry)!;
 await assert.rejects(editTimetableDraftMeeting(ctx,{...edit,dayOfWeek:another.dayOfWeek,startTime:another.startTime,endTime:another.endTime,venue:another.venue}),/overlap|clash|conflict/i);
 const saved=await editTimetableDraftMeeting(ctx,{...edit,venue:"EI Lab renamed by school"});assert.equal(saved.venue,"EI Lab renamed by school");
 assert.equal(saved.isApproved,false);assert.deepEqual(saved.lecturerUserIds,entry.lecturerUserIds);
 assert.equal(await ctx.db.timetableAudience.count({where:{timetableEntryId:entry.id}}),entry.audiences.length);
 const refreshed=await ctx.db.timetableVersion.findUniqueOrThrow({where:{id:draft.id}});
 await publishAcademicImport(ctx,{kind:'TIMETABLE',id:draft.id,sessionId,semesterId,updatedAt:refreshed.updatedAt.toISOString(),reason:'Publish reviewed correction',confirmSynthetic:true});
 assert.equal((await ctx.db.timetableVersion.findUniqueOrThrow({where:{id:published.id}})).status,'ARCHIVED');
 assert.equal(await ctx.db.timetableEntry.count({where:{versionId:draft.id,isApproved:true}}),153);
 await assert.rejects(editTimetableDraftMeeting(ctx,{...edit,expectedUpdatedAt:saved.updatedAt.toISOString()}),/draft/i);
});
it('rejects retired calendar spreadsheet uploads',async()=>{
 await assert.rejects(previewAcademicImport(ctx,'CALENDAR',sessionId,semesterId,await workbook('Academic_Calendar'),options),/PDF or Word/i);
});
it('invalidates previews on semester switch, preserves Alpha and imports the full Omega fixture',async()=>{
 const stale=await previewAcademicImport(ctx,'TIMETABLE',sessionId,semesterId,await workbook('Timetable'),options);const prior=await ctx.db.timetableEntry.count({where:{semesterId}});
 await ctx.db.semester.update({where:{id:semesterId},data:{isCurrent:false,isActive:false}});await ctx.db.semester.update({where:{id:omegaId},data:{isCurrent:true,isActive:true}});
 await assert.rejects(activeOperationPeriod(ctx,sessionId,semesterId));await assert.rejects(confirmAcademicImport(ctx,{sessionId,semesterId,token:stale.token!,proposal:stale.proposal,artifactRevision:stale.artifactRevision,reason:'Stale fixture',confirmSynthetic:true}));
 const p=await previewAcademicImport(ctx,'TIMETABLE',sessionId,omegaId,await workbook('Timetable','Omega'),options);assert.equal(p.counts.meetings,134);assert.equal(p.counts.allocations,280);assert.ok(p.token);
 await confirmAcademicImport(ctx,{sessionId,semesterId:omegaId,token:p.token!,proposal:p.proposal,artifactRevision:p.artifactRevision,reason:'Omega fixture review',confirmSynthetic:true});assert.equal(await ctx.db.timetableEntry.count({where:{semesterId}}),prior);
});
