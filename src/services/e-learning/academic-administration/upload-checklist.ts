import type { AcademicScope } from '../tenancy/context';


/** Display-only progress. Never included in readiness gates or activation prerequisites. */
export async function sessionUploadChecklist(scope: Pick<AcademicScope,'db'>, sessionId?: string | null) {
 const [timetable,calendar]=sessionId?await Promise.all([
  (()=>scope.db.timetableVersion.findFirst({where:{academicSessionId:sessionId,entries:{some:{}}},select:{id:true}}))(),
  (()=>scope.db.academicCalendar.findFirst({where:{academicSessionId:sessionId,documentPath:{not:null},NOT:{documentPath:''}},select:{id:true}}))(),
 ]):[null,null];
 const period=sessionId?`?${new URLSearchParams({session:sessionId})}`:'';
 return [
  {code:'TIMETABLE_UPLOAD',label:'Timetable uploaded for this session',complete:!!timetable,href:`/dapu/e-learning/timetables${period}`,informational:true as const},
  {code:'CALENDAR_UPLOAD',label:'Calendar document uploaded for this session',complete:!!calendar,href:`/dapu/e-learning/calendar-timelines${period}`,informational:true as const},
 ];
}
