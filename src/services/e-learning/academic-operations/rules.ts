import { badRequest, conflict } from '@/lib/service-error';
export const EVENT_CATEGORIES = ['Resumption','Orientation','Matriculation','Lectures','Academic advising','Mid-semester examinations','Lecture-free week','Examinations','Academic break','Public holiday','Convocation','Semester commencement','Semester completion','Other'] as const;
export const TIMELINE_TYPES = ['COURSE_REGISTRATION','COURSE_REGISTRATION_APPROVAL','CHANGE_OF_COURSE','RESULT_UPLOAD','RESULT_REVALIDATION','MAKEUP_APPLICATION'] as const;
const timelineActivities: Record<string, string> = {
 COURSE_REGISTRATION: 'Course registration', COURSE_REGISTRATION_APPROVAL: 'Registration approvals',
 CHANGE_OF_COURSE: 'Course add/drop', RESULT_UPLOAD: 'Result submission',
 RESULT_REVALIDATION: 'Result revalidation', MAKEUP_APPLICATION: 'Makeup applications',
};
export const timelineActivityLabel = (type: string) => timelineActivities[type] ?? type.replaceAll('_', ' ');
export function optionalTimelineName(value?: string) {
 const name = String(value ?? '').trim();
 if (name.length > 200) throw badRequest('Timeline name must be at most 200 characters.');
 return name;
}
export type CalendarEvent = { id: string; semesterId: string | null; title: string; description: string; category: string; start: string; end: string; allDay: boolean; cancelled: boolean; audience?: string; week?: string; operationKey?: string; dateStatus?: string };
export function text(value: unknown, label: string, max = 500) { const v = String(value ?? '').trim(); if (!v || v.length > max) throw badRequest(`${label} is required (maximum ${max} characters).`); return v; }
export function instant(value: unknown) { const str=String(value ?? ''); if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(str)) throw badRequest('Use a timestamp with an explicit timezone.'); const date=new Date(str); const parts=str.slice(0,10).split('-').map(Number); const day=new Date(Date.UTC(parts[0],parts[1]-1,parts[2])); if(day.toISOString().slice(0,10)!==str.slice(0,10)||!Number.isFinite(date.getTime())) throw badRequest('Invalid date.'); return date; }
export function eventInput(input: CalendarEvent, semesterIds: string[]): CalendarEvent {
 const start=instant(input.start),end=instant(input.end || input.start);
 if(end<start)throw badRequest('The event end must not precede its start.');
 if(input.semesterId && !semesterIds.includes(input.semesterId))throw badRequest('Event semester does not belong to this session.');
 return {id:text(input.id,'Event identifier',100),semesterId:input.semesterId||null,title:text(input.title,'Event title',200),description:String(input.description??'').slice(0,4000),category:text(input.category||'Other','Category',100),start:start.toISOString(),end:end.toISOString(),allDay:!!input.allDay,cancelled:!!input.cancelled,...(input.audience?{audience:String(input.audience).slice(0,150)}:{}),...(input.week?{week:String(input.week).slice(0,100)}:{}),...(input.operationKey?{operationKey:String(input.operationKey).slice(0,100)}:{}),...(input.dateStatus?{dateStatus:String(input.dateStatus).slice(0,40)}:{})};
}
export function timelineStatus(row: {state?: string; startDate:Date; endDate:Date}, active: boolean, now=new Date()) {
 if(row.state==='CANCELLED')return 'CANCELLED';
 if(row.state==='DRAFT')return 'DRAFT';
 if(!active || row.state==='CLOSED')return 'CLOSED';
 if(row.state==='SUSPENDED')return 'SUSPENDED';
 return now<row.startDate?'SCHEDULED':now<row.endDate?'OPEN':'CLOSED';
}
export function timelineTransition(row:{state:string;startDate:Date;endDate:Date},action:string,end:Date|null,reason:string,now=new Date()) {
 if(!reason.trim())throw badRequest('An administrative reason is required.');
 if(row.state==='CANCELLED')throw conflict('A cancelled timeline is read-only.');
 if(action==='extend') { if(!end || end<=row.endDate || end<=now)throw badRequest('Choose a later future deadline.'); return row.state==='SCHEDULED'&&row.endDate<=now?{endDate:end,state:'CLOSED'}:{endDate:end}; }
 if(action==='close')return {state:'CLOSED'};
 if(action==='suspend'){if(timelineStatus(row,true,now)!=='OPEN')throw conflict('Only an open timeline can be suspended.');return {state:'SUSPENDED'};}
 if(action==='cancel')return {state:'CANCELLED'};
 if(action==='reopen'){if(!['CLOSED','SUSPENDED'].includes(timelineStatus(row,true,now)) || row.endDate<=now)throw conflict('Extend the deadline before reopening an expired timeline.');return {state:'SCHEDULED'};}
 if(action==='schedule'){if(row.state!=='DRAFT')throw conflict('Only a draft may be scheduled.');return {state:'SCHEDULED'};}
 throw badRequest('Unsupported timeline action.');
}

export function availableTimelineActions(row:{state:string;startDate:Date;endDate:Date},now=new Date()){
 const state=timelineStatus(row,true,now);
 if(state==='CANCELLED')return [];
 if(state==='DRAFT')return ['schedule','cancel'];
 return ['extend',...(state==='OPEN'?['suspend']:[]),...(['CLOSED','SUSPENDED'].includes(state)&&row.endDate>now?['reopen']:[]),...(state!=='CLOSED'?['close']:[]),'cancel'];
}
