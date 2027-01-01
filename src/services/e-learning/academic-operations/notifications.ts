import { elearningDb } from '@/lib/database/elearning';
import { systemAcademicDatabase } from '../tenancy/database';
import { withAcademicPeriod } from '../academic-administration/periods.service';
import { timelineStatus } from './rules';
import { notifyInstitutionAcademics } from '../shared/identity';
// Like the existing notification workflows, delivery uses the shared Core inbox and is best-effort.
// This bounded, authenticated sweep observes derived transitions; no scheduled status mutation is needed.
export async function sweepAcademicTimelineNotifications(){
 let cursor:string|undefined;let notified=0,scanned=0;
 for(let page=0;page<50;page++){
  const rows=await elearningDb.academicTimeFrame.findMany({where:{state:'SCHEDULED',semester:{isCurrent:true,isActive:true,completedAt:null},academicSession:{isCurrent:true,isActive:true,completedAt:null}},orderBy:{id:'asc'},take:100,...(cursor?{cursor:{id:cursor},skip:1}:{})});
  for(const row of rows){scanned++;const db=systemAcademicDatabase(row.institutionId,'academic timeline notification');
   const claimed=await withAcademicPeriod({institutionId:row.institutionId,db},async tx=>{
    const current=await tx.academicTimeFrame.findUnique({where:{id:row.id},include:{semester:{include:{academicSession:true}}}});if(!current)return null;
    const active=current.semester.isCurrent&&current.semester.isActive&&!current.semester.completedAt&&current.semester.academicSession.isCurrent&&!current.semester.academicSession.completedAt;
    const effective=timelineStatus(current,active); const phase=effective==='OPEN'&&current.endDate.getTime()-Date.now()<=86400000?'DEADLINE_SOON':effective; if(!active||!['OPEN','CLOSED','DEADLINE_SOON'].includes(phase)||phase===current.notificationPhase)return null;
    await tx.academicTimeFrame.update({where:{id:row.id},data:{notificationPhase:phase,updatedAt:current.updatedAt}});return {phase,name:current.name||current.type,audience:current.audience};
   });
   if(claimed){const recipients=claimed.audience==='HOD'?(await db.hodProfile.findMany({select:{userId:true}})).map(h=>h.userId):undefined;await notifyInstitutionAcademics(row.institutionId,claimed.audience,{type:'ACADEMIC_TIMELINE',title:`${claimed.name} ${claimed.phase.toLowerCase().replaceAll('_',' ')}`,message:`${claimed.name} is now ${claimed.phase.toLowerCase().replaceAll('_',' ')}.`,link:'/e-learning/academic-updates'},recipients);notified++;}
  }
  if(rows.length<100)break;cursor=rows.at(-1)!.id;
 }
 return {scanned,notified};
}
