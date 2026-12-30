import type { AcademicContext } from '../tenancy/context';
import type { CalendarEvent } from './rules';
/** Informational audience filtering never grants an operation-window permission. */
export async function calendarEventsForActor(ctx: AcademicContext, events: CalendarEvent[]) {
 if(ctx.role==='dapu')return events;
 const profile=ctx.role==='student'?await ctx.db.studentProfile.findUnique({where:{userId:ctx.userId},include:{department:true}}):ctx.role==='hod'?await ctx.db.hodProfile.findUnique({where:{userId:ctx.userId},include:{department:true}}):await ctx.db.facultyProfile.findUnique({where:{userId:ctx.userId},include:{department:true}});
 const scopes=new Set(['ALL',ctx.role.toUpperCase()]);
 if(ctx.role!=='student'){scopes.add('STAFF');if(ctx.role==='hod')scopes.add('FACULTY');}
 if(profile){scopes.add(`DEPARTMENT:${profile.departmentId}`);scopes.add(`COLLEGE:${profile.department.collegeId}`);if('programmeId'in profile&&profile.programmeId)scopes.add(`PROGRAMME:${profile.programmeId}`);if('level'in profile){scopes.add(`${profile.level}L`);scopes.add(profile.level===100?'FRESH':'RETURNING');}}
 return events.filter(event=>scopes.has(event.audience??'ALL'));
}

export async function validateCalendarAudiences(scope: {db: Pick<AcademicContext['db'],'programme'|'department'|'college'>}, events: CalendarEvent[]) {
 const scopes=events.map(e=>e.audience??'ALL');
 const common=(value:string)=>['ALL','RETURNING','FRESH','STUDENT','STAFF','FACULTY','HOD','DAPU'].includes(value)||/^[1-7]00L$/.test(value);
 if(scopes.every(common))return;
 const [programmes,departments,colleges]=await Promise.all([scope.db.programme.findMany({select:{id:true,code:true,name:true}}),scope.db.department.findMany({select:{id:true,code:true,name:true}}),scope.db.college.findMany({select:{id:true,code:true,name:true}})]);
 const {resolveCalendarAudience}=await import('./imports/snapshot');
 for(const event of events)event.audience=resolveCalendarAudience(event.audience??'ALL',{programmes,departments,colleges});
}
