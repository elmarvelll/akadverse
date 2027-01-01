import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import type { AcademicContext } from "../../tenancy/context";
import type { CurrentAcademicContext } from "../../shared/academic-calendar";
mock.module("../../shared/identity",{namedExports:{resolveIdentities:async()=>new Map(),fullName:()=>"Lecturer"}});
mock.module("../../academic-administration/curriculum-resolution",{namedExports:{assignedCourseFilter:async()=>({curriculumId:"assigned",programmeId:"programme",level:100}),offeringPeriodFilter:()=>({semesterId:"semester"})}});
let service:typeof import("../eligible-courses.service");
let selected:string[]=[], passed=false, active=true;
const context=()=>({session:{id:"session",name:"2026/2027",isCurrent:active,isActive:true,completedAt:null},semester:{id:"semester",academicSessionId:"session",name:"Alpha",isCurrent:active,isActive:true,completedAt:null,semesterSlotId:"slot"}} as CurrentAcademicContext);
const row=(id:string,type="CORE")=>({id:`allocation-${id}`,courseId:id,courseType:type,level:100,creditUnits:3,programmeId:"programme",course:{id,code:id,title:id,description:null,department:null},offerings:[{id:`offering-${id}`,lecturers:[]}]});
const db={courseOffering:{findUnique:async()=>null},studentProfile:{findUnique:async()=>({programmeId:"programme",level:100})},courseRegistration:{findUnique:async()=>selected.length?{items:selected.map(courseId=>({courseId}))}:null},result:{findMany:async()=>passed?[{courseId:"core",gradePoint:5}]:[]},curriculumAssignment:{findMany:async()=>[]},curriculumCourse:{findMany:async(args:{where:unknown})=>{assert.match(JSON.stringify(args.where),/assigned/);return[row("core"),row("elective","ELECTIVE"),row("optional","OPTIONAL")]}},academicSession:{findFirst:async()=>context().session},semester:{findFirst:async()=>context().semester}};
const scope={institutionId:"school",userId:"student",role:"student",db} as unknown as AcademicContext;
before(async()=>{service=await import("../eligible-courses.service")});
beforeEach(()=>{selected=[];passed=false;active=true});
it("grants core learning without any registration or registration timeline",async()=>{
  assert.deepEqual((await service.getStudentEligibleCourses(scope,"student",context())).map(c=>c.id),["core"]);
});
it("keeps core access independent of a submitted or rejected selection and restricts electives",async()=>{
  selected=["elective"];
  assert.deepEqual((await service.getStudentEligibleCourses(scope,"student",context())).map(c=>c.id),["core","elective"]);
});
it("does not repeat passed courses, and closes current access when the semester deactivates",async()=>{
  passed=true;assert.equal((await service.getStudentEligibleCourses(scope,"student",context())).length,0);
  passed=false;active=false;assert.equal((await service.getStudentEligibleCourses(scope,"student",context())).length,0);
});
it("rejects unrelated offering IDs even when the course ID matches",async()=>{
  assert.equal(await service.canAccessCourseLearning(scope,"student",{id:"offering-core",curriculumCourse:{courseId:"core"}}),true);
  await assert.rejects(service.assertStudentLearningAccess(scope,"student",{id:"unrelated",curriculumCourse:{courseId:"core"}}),{status:403});
});
