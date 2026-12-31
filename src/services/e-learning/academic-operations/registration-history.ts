import type { AcademicScope } from '../tenancy/context';
import { resolveIdentities, fullName } from '../shared/identity';
export type RegistrationAttempt={id:string;recordedAt:Date;status:string;decisionNote:string|null;adviserNote:string|null;adviserName:string|null;hodName:string|null;courses:string[]};
/** Only IDs obtained from the caller's authorized registration query belong here. */
export async function registrationAttemptHistory(scope:AcademicScope,ids:string[]):Promise<Map<string,RegistrationAttempt[]>>{
 if(!ids.length)return new Map();
 const changes=await scope.db.academicOperationChange.findMany({where:{kind:'APPLICATION',action:'RESUBMISSION',entityKey:{in:ids}},orderBy:{createdAt:'desc'},take:1000});
 type Previous={status?:string;decisionNote?:string;adviserNote?:string;adviserDecidedByUserId?:string;hodDecidedByUserId?:string;items?:{course?:{code?:string};courseId?:string}[]};
 const snapshots=changes.map(change=>({change,before:(change.before??{}) as Previous}));
 const names=await resolveIdentities(snapshots.flatMap(({before})=>[before.adviserDecidedByUserId,before.hodDecidedByUserId].filter((id):id is string=>!!id)));
 const result=new Map<string,RegistrationAttempt[]>();
 for(const {change,before} of snapshots){const attempts=result.get(change.entityKey)??[];attempts.push({id:change.id,recordedAt:change.createdAt,status:before.status??'REJECTED',decisionNote:before.decisionNote??null,adviserNote:before.adviserNote??null,adviserName:before.adviserDecidedByUserId?fullName(names.get(before.adviserDecidedByUserId)):null,hodName:before.hodDecidedByUserId?fullName(names.get(before.hodDecidedByUserId)):null,courses:(before.items??[]).map(item=>item.course?.code??item.courseId??'Course')});result.set(change.entityKey,attempts);}
 return result;
}
