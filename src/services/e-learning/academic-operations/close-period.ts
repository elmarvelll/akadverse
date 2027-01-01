import type { AcademicTransaction } from '../tenancy/database';
import type { AcademicContext } from '../tenancy/context';
import type { Prisma } from '@/generated/prisma-elearning';
const snapshot=(v:unknown):Prisma.InputJsonValue=>JSON.parse(JSON.stringify(v));
/** Called only inside the caller's academic-period lock and transaction, before the parent closes. */
export async function closePeriodOperations(tx:AcademicTransaction,ctx:Pick<AcademicContext,'institutionId'|'userId'>,sessionId:string,semesterId?:string){
 const where={institutionId:ctx.institutionId,academicSessionId:sessionId,...(semesterId?{semesterId}:{})};
 const [timelines,notices]=await Promise.all([
  tx.academicTimeFrame.findMany({where:{...where,state:{notIn:['CANCELLED','CLOSED']}}}),
  tx.academicAnnouncement.findMany({where:{...where,status:'PUBLISHED'}})
 ]);
 const timestamp=new Date();
 await tx.academicTimeFrame.updateMany({where:{...where,state:{notIn:['CANCELLED','CLOSED']}},data:{state:'CLOSED',updatedAt:timestamp}});
 await tx.academicAnnouncement.updateMany({where:{...where,status:'PUBLISHED'},data:{status:'ARCHIVED',updatedAt:timestamp}});
 const changes=[
  ...timelines.map(row=>({academicSessionId:sessionId,semesterId:row.semesterId,kind:'TIMELINE',entityKey:row.id,action:'PERIOD_CLOSED',reason:semesterId?'Semester completed':'Academic session completed',actorUserId:ctx.userId,before:snapshot(row),after:snapshot({...row,state:'CLOSED',updatedAt:timestamp})})),
  ...notices.map(row=>({academicSessionId:sessionId,semesterId:row.semesterId,kind:'ANNOUNCEMENT',entityKey:row.id,action:'PERIOD_ARCHIVED',reason:semesterId?'Semester completed':'Academic session completed',actorUserId:ctx.userId,before:snapshot(row),after:snapshot({...row,status:'ARCHIVED',updatedAt:timestamp})}))
 ];
 if(changes.length)await tx.academicOperationChange.createMany({data:changes});
 // Published schedules retain their approval as historical evidence. Current readers use the active period.
}
