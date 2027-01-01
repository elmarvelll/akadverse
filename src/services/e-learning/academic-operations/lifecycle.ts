import { notifyInstitutionAcademics } from "../shared/identity";
import { text } from "./rules";
import { closePeriodOperations } from './close-period';
import type { AcademicContext } from '../tenancy/context';
import { assertDapu, withAcademicPeriod } from '../academic-administration/periods.service';
import { conflict, notFound } from '@/lib/service-error';
// Period association controls current visibility; history and pending decisions are never rewritten.
export async function completeSemester(ctx:AcademicContext,id:string,reason:string){
 assertDapu(ctx);reason=text(reason,'Completion reason',2000);
 let changed=false;
 const result=await withAcademicPeriod(ctx,async tx=>{
  const sem=await tx.semester.findUnique({where:{id},include:{academicSession:true}});if(!sem)throw notFound();
  if(sem.completedAt)return sem;
  if(!sem.isCurrent&&!sem.activatedAt&&!sem.deactivatedAt)throw conflict('Activate a semester before completing it.');
  if(sem.academicSession.completedAt||!sem.academicSession.isCurrent)throw conflict('Only a semester of the active session can be completed.');
  changed=true;
  await closePeriodOperations(tx,ctx,sem.academicSessionId,id);
  const saved=await tx.semester.update({where:{id},data:{isCurrent:false,isActive:false,completedAt:new Date(),deactivatedAt:new Date()}});
  await tx.academicOperationChange.create({data:{academicSessionId:sem.academicSessionId,semesterId:id,kind:'LIFECYCLE',entityKey:id,action:'COMPLETE',reason,actorUserId:ctx.userId}});return saved;
 });
 if(changed)await notifyInstitutionAcademics(ctx.institutionId,'ALL',{type:'ACADEMIC_PERIOD_CLOSED',title:'Semester completed',message:`${result.name} has been completed. Its operational timelines are closed and its academic records remain in history.`,link:'/e-learning/academic-updates'});
 return result;
}
