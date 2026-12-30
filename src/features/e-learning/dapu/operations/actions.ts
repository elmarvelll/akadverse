'use server';
import { requireAcademicContext } from '@/services/e-learning/tenancy/context';
import { saveCalendarDocument, saveTimeline, actOnTimeline, saveSchedule, saveAnnouncement } from '@/services/e-learning/academic-operations/service';
import { completeSemester } from '@/services/e-learning/academic-operations/lifecycle';
import { ServiceError, badRequest } from '@/lib/service-error';
import { revalidatePath } from 'next/cache';
import type { DayOfWeek } from '@/generated/prisma-elearning';
import { revisePublishedTimetable, editTimetableDraftMeeting } from '@/services/e-learning/academic-operations/imports/service';
import { assertDapuCapability } from '@/lib/academic/dapu-capabilities';
export async function academicOperationAction(fd:FormData):Promise<{error?:string;message?:string}>{
 const ctx=await requireAcademicContext(['dapu'], 'EDIT_OPERATIONS');const t=(key:string)=>{const value=String(fd.get(key)??'');return ['start','end','expiresAt'].includes(key)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)?value+':00Z':value;};
 try{
  assertDapuCapability(ctx, t('operation')==='complete-semester'?'MANAGE_SEMESTERS':t('operation')==='timeline-action'||t('publish')==='yes'||t('operation')==='timeline'&&t('draft')!=='yes'?'PUBLISH_OPERATIONS':'EDIT_OPERATIONS');
  const common={sessionId:t('sessionId'),semesterId:t('semesterId'),reason:t('reason'),expectedUpdatedAt:t('updatedAt')};
  switch(t('operation')){
   case 'calendar-document': await saveCalendarDocument(ctx,{...common,title:t('title'),publish:t('publish')==='yes',documentPath:t('documentPath')||undefined,documentName:t('documentName')});break;
   case 'timeline': await saveTimeline(ctx,{...common,id:t('id')||undefined,type:t('type'),name:t('name'),description:t('description'),start:t('start'),end:t('end'),draft:t('draft')==='yes',audience:t('audience')});break;
   case 'timeline-action': await actOnTimeline(ctx,t('id'),t('action'),t('reason'),t('end')||undefined,t('updatedAt'));break;
   case 'announcement': await saveAnnouncement(ctx,{...common,id:t('id')||undefined,title:t('title'),body:t('body'),audience:t('audience'),publish:t('publish')==='yes',archive:t('archive')==='yes',expiresAt:t('expiresAt')});break;
   case 'timetable-revise': await revisePublishedTimetable(ctx,{...common,id:t('id')});break;
   case 'timetable-draft-meeting': await editTimetableDraftMeeting(ctx,{...common,id:t('id'),dayOfWeek:t('dayOfWeek'),startTime:t('startTime'),endTime:t('endTime'),venue:t('venue')});break;
   case 'timetable': await saveSchedule(ctx,{...common,id:t('id')||undefined,courseId:t('courseId'),dayOfWeek:t('dayOfWeek') as DayOfWeek,startTime:t('startTime'),endTime:t('endTime'),venue:t('venue'),kind:t('kind'),examinationDate:t('examinationDate'),publish:t('publish')==='yes'});break;
   case 'complete-semester': await completeSemester(ctx,t('semesterId'),t('reason'));break;
   default:throw badRequest('Unsupported operation.');
  }
  for(const path of ['/dapu/e-learning','/student/e-learning','/faculty/e-learning','/hod/e-learning','/e-learning/academic-updates'])revalidatePath(path,'layout');
  return {message:'Saved successfully.'};
 }catch(error){if(error instanceof ServiceError)return {error:error.message};console.error('Academic operation failed',error instanceof Error?error.name:'Unknown');return {error:'The update could not be saved. Refresh and review your data before retrying.'};}
}
