import '@tests/helpers/env';
import { it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
let historyReads=0;
mock.module('@/services/e-learning/shared/auth',{namedExports:{requireElearningRole:async()=>({user:{id:'student'}}),requireStudentProfile:async()=>({level:100})}});
mock.module('@/services/e-learning/shared/academic-calendar',{namedExports:{getCurrentAcademicContext:async()=>null}});
mock.module('@/services/e-learning/tenancy/context',{namedExports:{requireAcademicContext:async()=>({institutionId:'school',db:{}})}});
mock.module('@/services/e-learning/course-registration/student-registration.service',{namedExports:{findRegistration:async()=>null,getRegistrationHistory:async()=>{historyReads++;return [{id:'registration',status:'PENDING_HOD',academicSession:{name:'2026/2027'},semester:{name:'Alpha'},items:[{course:{code:'CURRENT100'}}],adviserNote:'Awaiting review',decisionNote:null,attempts:[{id:'attempt',recordedAt:new Date(),status:'REJECTED',courses:['PREVIOUS100'],adviserName:'Advisor',hodName:'Head',adviserNote:'Previous adviser decision',decisionNote:'Previous rejection'}]}];}}});
it('keeps unresolved registrations and previous decisions readable without an active semester',async()=>{
 const Page=(await import('../views/PageView')).default;
 const html=renderToStaticMarkup(await Page());
 assert.equal(historyReads,1);assert.match(html,/No active semester/);assert.match(html,/Registration History/);assert.match(html,/Pending HOD approval/);assert.match(html,/CURRENT100/);assert.match(html,/PREVIOUS100/);assert.match(html,/Previous rejection/);
});
