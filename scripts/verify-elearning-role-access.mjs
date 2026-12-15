// Real credentials-login and HTTP authorization checks against explicitly isolated local databases.
// Uses synthetic accounts only, blanks deployment credentials, and never contacts external providers.
import fs from 'node:fs';
import path from 'node:path';
import {parseEnv} from 'node:util';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {randomBytes,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const require=createRequire(path.join(process.cwd(),'package.json'));
const coreUrl=process.env.TEST_DATABASE_URL,academicUrl=process.env.TEST_ELEARNING_DATABASE_URL;
for(const url of[coreUrl,academicUrl]){if(!url)throw Error('Explicit test database URLs required');const u=new URL(url);if(!['127.0.0.1','localhost'].includes(u.hostname)||!u.pathname.endsWith('_test'))throw Error('Only isolated localhost *_test databases allowed');}
const port=Number(process.env.ROLE_TEST_PORT??3116),base=`http://localhost:${port}`;
const env={...process.env};
for(const file of['.env','.env.local','.env.production','.env.production.local'])if(fs.existsSync(file))for(const key of Object.keys(parseEnv(fs.readFileSync(file,'utf8'))))env[key]='';
Object.assign(env,{DATABASE_URL:coreUrl,DIRECT_URL:coreUrl,ELEARNING_DATABASE_URL:academicUrl,ELEARNING_DIRECT_URL:academicUrl,NEXTAUTH_SECRET:randomBytes(48).toString('hex'),NEXTAUTH_URL:base,APP_BASE_URL:base,NODE_ENV:'production',ENABLE_DEV_LOGIN:'false',PAYSTACK_MODE:'test',AI_INGEST_ENABLED:'false',AI_V2_ENABLED:'true',REVISION_QUESTIONS_ENABLED:'true',REVISION_GENERATION_ENABLED:'false',REVISION_WORKSPACE_ENABLED:'true',LIVEKIT_URL:'wss://classroom.example.test',LIVEKIT_API_KEY:'synthetic-role-test',LIVEKIT_API_SECRET:randomBytes(32).toString('hex')});
// Fix the test process's own Prisma targets before importing any fixtures.
process.env.DATABASE_URL=coreUrl;process.env.DIRECT_URL=coreUrl;process.env.ELEARNING_DATABASE_URL=academicUrl;process.env.ELEARNING_DIRECT_URL=academicUrl;
const {PrismaClient}=require('@prisma/client'),{PrismaClient:Academic}=require('./src/generated/prisma-elearning');
const db=new PrismaClient({datasourceUrl:coreUrl}),academic=new Academic({datasourceUrl:academicUrl});
const bcrypt=require('bcryptjs');const password=randomBytes(24).toString('hex'),passwordHash=await bcrypt.hash(password,4);
const checks=[],failures=[];let server;const logPath=process.env.ROLE_TEST_SERVER_LOG??'/tmp/akadverse-elearning-role-http-server.log';
const log=fs.openSync(logPath,'w');
const check=async(name,work)=>{try{await work();checks.push(name);}catch(e){failures.push({name,message:String(e.message).slice(0,500)});}};
const users={};let scenario,classroom;
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?files(path.join(dir,d.name)):[path.join(dir,d.name)]);}
function client(){const jar=new Map();return{async request(url,options={}){const response=await fetch(new URL(url,base),{...options,redirect:'manual',headers:{...options.headers,...(jar.size?{cookie:[...jar].map(([k,v])=>`${k}=${v}`).join('; ')}:{})},signal:AbortSignal.timeout(20000)});for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0];const i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));}return response;}};}
const cohort=['student','faculty','hod','dapu','admin','super_admin','dean','vc','studentAdmin','unassignedFaculty'];
try{
 const {courseScenario}=await import('../tests/helpers/elearning-fixtures.ts');scenario=await courseScenario();
 const previous=await db.institution.findUnique({where:{legacyWorkspaceKey:'existing-academic-workspace'}});
 if(previous&&previous.name!=='Synthetic Covenant role acceptance')throw Error('Only this harness owns the local workspace fixture');
 const institution=previous??await db.institution.create({data:{name:'Synthetic Covenant role acceptance',identityKey:'TEST:'+randomUUID(),slug:'role-'+randomUUID(),country:'Nigeria',countryCode:'NG',defaultDomain:'cu.example.test',discoveredDomains:[],isApproved:true,legacyWorkspaceKey:'existing-academic-workspace'}});
 const profile=await academic.studentProfile.findUniqueOrThrow({where:{userId:scenario.studentId}});
 for(const label of cohort){const role=label==='studentAdmin'?'student':label==='unassignedFaculty'?'faculty':label;const id=label==='student'?scenario.studentId:label==='faculty'?scenario.lecturerId:label==='unassignedFaculty'?scenario.otherLecturerId:randomUUID();const email=`role-${randomUUID()}@cu.example.test`;const user=await db.user.create({data:{id,email,role,firstName:'Synthetic',lastName:label,password:passwordHash,isAdmin:label==='studentAdmin',...(!['admin','super_admin'].includes(role)?{institutionMembership:{create:{institutionId:institution.id,requestedRole:role,emailVerifiedAt:new Date()}}}:{})}});users[label]={id:user.id,email:user.email,role,label};
 if(role==='hod')await academic.hodProfile.create({data:{userId:id,departmentId:profile.departmentId}});
 if(role==='dapu')await academic.dapuProfile.create({data:{userId:id}});
 if(label==='studentAdmin')await academic.studentProfile.create({data:{userId:id,departmentId:profile.departmentId,programmeId:profile.programmeId,level:100,admissionSessionId:scenario.ctx.session.id}});
 }
 await academic.academicSession.updateMany({where:{isCurrent:true},data:{isCurrent:false}});
 await academic.academicSession.update({where:{id:scenario.ctx.session.id},data:{isCurrent:true}});await academic.semester.update({where:{id:scenario.ctx.semester.id},data:{isCurrent:true}});
 scenario.curriculumId=(await academic.curriculumCourse.findUniqueOrThrow({where:{id:scenario.offering.curriculumCourseId},select:{curriculumId:true}})).curriculumId;
 classroom=await academic.classroomSession.create({data:{courseOfferingId:scenario.offering.id,hostUserId:scenario.lecturerId,lessonTopic:'Synthetic role lesson',lessonWeekNumber:1,lessonVersion:1}});
 server=spawn('npm',['start','--','--hostname','localhost','--port',String(port)],{env,detached:true,stdio:['ignore',log,log]});
 let ready=false;for(let i=0;i<80;i++){if(server.exitCode!==null)throw Error('Local HTTP server stopped; inspect sanitized server log');try{const r=await fetch(base+'/api/auth/providers');if(r.status===200){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,'Local production server ready');
 for(const user of Object.values(users)){user.client=client();const csrf=await(await user.client.request('/api/auth/csrf')).json();const r=await user.client.request('/api/auth/callback/credentials',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:base},body:new URLSearchParams({csrfToken:csrf.csrfToken,email:user.email,password,json:'true',callbackUrl:base+'/'}).toString()});assert.equal(r.status,200,`Real credentials login for ${user.label}`);const session=await(await user.client.request('/api/auth/session')).json();assert.equal(session.user.id,user.id);assert.equal(session.user.role,user.role);checks.push('real credentials login/session: '+user.label);}
 await check('wrong password refused',async()=>{const c=client();const csrf=await(await c.request('/api/auth/csrf')).json();const r=await c.request('/api/auth/callback/credentials',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:base},body:new URLSearchParams({csrfToken:csrf.csrfToken,email:users.student.email,password:randomUUID(),json:'true'}).toString()});assert.equal(r.status,401);});
 const pages=files('src/app/e-learning').filter(p=>p.endsWith('/page.tsx')&&/^src\/app\/e-learning\/(student|faculty|hod|dapu|dean|vc)\//.test(p)).map(p=>'/'+p.replace(/^src\/app\//,'').replace(/\/page.tsx$/,'').replace('[courseId]',scenario.course.id).replace('[offeringId]',scenario.offering.id).replace('[sessionId]',classroom.id).replace('[id]',scenario.curriculumId));
 for(const page of pages){const role=page.split('/')[2],owner=users[role];if(!owner)continue;
 await check('owner page '+page,async()=>{const r=await owner.client.request(page);const html=await r.text();assert.equal(r.status,200);assert.ok(!/Your institution&#x27;s academic workspace is not available|Your institution's academic workspace is not available|Internal Server Error|data-next-error/.test(html),'No streamed server error');});
 for(const label of['student','faculty','hod','dapu'])if(label!==role)await check(`${label} blocked from ${page}`,async()=>{const r=await users[label].client.request(page);assert.ok([303,307,308].includes(r.status));});
 }
 for(const role of['student','faculty','hod','dapu'])await check('anonymous '+role+' dashboard',async()=>{const r=await client().request(`/e-learning/${role}/dashboard`);assert.equal(r.status,307);assert.equal(new URL(r.headers.get('location'),base).pathname,'/login');});
 const api=[
 {path:'/api/e-learning/documents/missing/access',method:'GET',ok:{student:404,faculty:404,hod:404,dapu:404}},
 {path:'/api/e-learning/pdfjs/build/pdf.worker.min.mjs',method:'GET',ok:{student:200,faculty:200,hod:200,dapu:200}},
 {path:`/api/e-learning/classroom/${classroom.id}/state`,method:'GET',ok:{student:200,faculty:200,hod:403,dapu:403}},
 {path:`/api/e-learning/classroom/${classroom.id}/token`,method:'GET',ok:{student:200,faculty:200,hod:403,dapu:403}},
 {path:`/api/e-learning/classroom/${classroom.id}/stuwart`,method:'GET',ok:{student:200,faculty:403,hod:403,dapu:403}},
 {path:`/api/e-learning/classroom/${classroom.id}/stuwart`,method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/conversations',method:'GET',ok:{student:200,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/conversations',method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/conversations/missing',method:'GET',ok:{student:404,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/conversations/missing',method:'DELETE',ok:{student:404,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/conversations/missing/messages',method:'POST',ok:{student:404,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/chat',method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/attachments',method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/stewart/attachments',method:'DELETE',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/revision',method:'GET',ok:{student:200,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/revision',method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/learning?run=missing',method:'GET',ok:{student:404,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/learning',method:'POST',ok:{student:400,faculty:403,hod:403,dapu:403}},
 {path:'/api/e-learning/admin/learning',method:'POST',ok:{student:403,faculty:403,hod:403,dapu:403,studentAdmin:400}},
 {path:'/api/e-learning/admin/revision-generation',method:'POST',ok:{student:403,faculty:403,hod:403,dapu:403,studentAdmin:400}},
 {path:'/api/e-learning/admin/learning',method:'GET',ok:{student:403,faculty:403,hod:403,dapu:403,studentAdmin:200}},
 {path:'/api/e-learning/admin/revision-generation',method:'GET',ok:{student:403,faculty:403,hod:403,dapu:403,studentAdmin:200}},
 ];
 const apiFiles=files('src/app/api/e-learning').filter(p=>p.endsWith('/route.ts'));
 const inventory=apiFiles.flatMap(file=>{
  const route='/'+file.replace(/^src\/app\//,'').replace(/\/route.ts$/,'');
  const pattern=new RegExp('^'+route.split('/').map(part=>part.startsWith('[...')?'.+':part.startsWith('[')?'[^/]+':part).join('/')+'$');
  return [...fs.readFileSync(file,'utf8').matchAll(/export\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE|HEAD)\b/g)].map(m=>({route,method:m[1],pattern}));
 });
 await check('all implemented e-learning API methods are covered',async()=>{
  for(const endpoint of inventory)assert.ok(api.some(p=>p.method===endpoint.method&&endpoint.pattern.test(p.path.split('?')[0])),endpoint.method+' '+endpoint.route+' missing from permission matrix');
 });
 for(const endpoint of api){for(const [role,status]of Object.entries(endpoint.ok))await check(`${role} ${endpoint.method} ${endpoint.path}`,async()=>{const r=await users[role].client.request(endpoint.path,{method:endpoint.method,...(['POST','PATCH','DELETE'].includes(endpoint.method)?{headers:{'content-type':'application/json',origin:base},body:'{}'}:{})});assert.equal(r.status,status, `Expected ${status}; received ${r.status}: ${r.status===status?'':String((await r.json().catch(()=>({}))).error??'no error message')}`);});await check(`anonymous ${endpoint.method} ${endpoint.path}`,async()=>{const r=await client().request(endpoint.path,{method:endpoint.method,...(['POST','PATCH','DELETE'].includes(endpoint.method)?{headers:{'content-type':'application/json',origin:base},body:'{}'}:{})});assert.equal(r.status,401);});}
 for(const role of['student','faculty'])await check(role+' LiveKit publishing grant',async()=>{
  const data=await(await users[role].client.request(`/api/e-learning/classroom/${classroom.id}/token`)).json();
  const claims=JSON.parse(Buffer.from(data.token.split('.')[1],'base64url').toString());
  assert.equal(claims.video.canPublish,role==='faculty');assert.equal(claims.video.canSubscribe,true);assert.equal(claims.video.canPublishData,false);
 });
 for(const endpoint of['/api/e-learning/revision','/api/e-learning/learning'])await check('cross-origin student POST rejected '+endpoint,async()=>{
  const r=await users.student.client.request(endpoint,{method:'POST',headers:{'content-type':'application/json',origin:'https://other.example.test'},body:'{}'});assert.equal(r.status,403);
 });
 for(const role of['admin','super_admin'])await check(role+' cannot use academic document API',async()=>{assert.equal((await users[role].client.request('/api/e-learning/documents/missing/access')).status,403);});
 await check('unassigned lecturer cannot inspect another lecturer classroom',async()=>{assert.equal((await users.unassignedFaculty.client.request(`/api/e-learning/classroom/${classroom.id}/state`)).status,403);});
 await check('another student cannot inspect an unregistered classroom',async()=>{assert.equal((await users.studentAdmin.client.request(`/api/e-learning/classroom/${classroom.id}/state`)).status,403);});
 await check('existing login cannot bypass revoked membership',async()=>{await db.institutionMembership.update({where:{userId:users.student.id},data:{isActive:false}});try{assert.equal((await users.student.client.request(`/api/e-learning/classroom/${classroom.id}/state`)).status,403);}finally{await db.institutionMembership.update({where:{userId:users.student.id},data:{isActive:true}});}});
 await check('old session cannot bypass stored role change',async()=>{await db.user.update({where:{id:users.student.id},data:{role:'faculty'}});try{assert.equal((await users.student.client.request(`/api/e-learning/classroom/${classroom.id}/state`)).status,403);}finally{await db.user.update({where:{id:users.student.id},data:{role:'student'}});}});
 const output={pageCount:pages.length,apiRouteCount:apiFiles.length,apiMethodCount:inventory.length,passed:checks.length,failed:failures.length,checks,failures,scope:'Synthetic localhost databases only; no external provider execution',serverLog:logPath};fs.writeFileSync(process.env.ROLE_TEST_REPORT??'/tmp/akadverse-elearning-role-http-report.json',JSON.stringify(output,null,2));console.log(JSON.stringify({passed:checks.length,failed:failures.length,failures},null,2));if(failures.length)process.exitCode=1;
}finally{if(server?.pid){try{process.kill(-server.pid,'SIGTERM');}catch{server.kill('SIGTERM');}}fs.closeSync(log);await Promise.all([db.$disconnect(),academic.$disconnect()]);}
