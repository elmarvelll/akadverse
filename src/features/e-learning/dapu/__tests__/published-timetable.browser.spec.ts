import {it} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
it('shows only programme, level and course-code filters and the weekly grid, without duplicate published lecture panels',async()=>{
 const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
 import React from 'react';import {createRoot} from 'react-dom/client';
 import {TimetablesPage} from './src/features/e-learning/dapu/operations/LivePages';
 import Theme from './src/features/e-learning/shared/components/DapuTheme';
 const semester={id:'semester',name:'Alpha',isCurrent:true,isActive:true,completedAt:null,sequence:1,semesterSlotId:'slot'};
 const session={id:'session',name:'2026/2027',isCurrent:true,isActive:true,completedAt:null,semesters:[semester]};
 const course={id:'course',code:'CHE101',title:'Chemistry'};
 window.ctx={userId:'dapu',institutionId:'school',role:'dapu',db:{academicSession:{findMany:async()=>[session]},programme:{findMany:async()=>[{id:'programme',name:'Chemical Engineering',durationYears:5}]},curriculumAssignment:{findMany:async()=>[]},curriculumCourse:{findMany:async()=>[]},timetableVersion:{findMany:async()=>[{id:'published',status:'PUBLISHED',kind:'LECTURE',version:1,createdAt:new Date(),updatedAt:new Date()}]},course:{findMany:async()=>[course]},timetableEntry:{findMany:async args=>{window.where=args.where;return [{id:'meeting',course,semester,version:{status:'PUBLISHED'},versionId:'published',kind:'LECTURE',dayOfWeek:'MONDAY',startTime:'09:00',endTime:'10:00',venue:'LT1',isApproved:true,lecturerUserIds:[],audiences:[{curriculumCourse:{level:100,programme:{name:'Chemical Engineering'}}}]}]}}}};
 TimetablesPage({searchParams:Promise.resolve({programme:'programme',level:'100',course:'course',college:'obsolete',department:'obsolete',day:'FRIDAY',venue:'obsolete',from:'23:00',until:'23:59'})}).then(page=>createRoot(document.getElementById('root')).render(<Theme initialDark={true}><main className="elearning-shell">{page}</main></Theme>));`},bundle:true,write:false,outdir:'.local/diagnostics/published-timetable-bundle',format:'iife',platform:'browser',jsx:'automatic',define:{'process.env.NODE_ENV':'"development"'},plugins:[{name:'page-dependencies',setup(build){
 build.onResolve({filter:/^next\/link$/},()=>({path:'link',namespace:'stub'}));
 build.onResolve({filter:/^@\/services\//},args=>/tenancy\/context$|operation-settings$|shared\/identity$|registration-history$|registration-filters$/.test(args.path)?{path:args.path,namespace:'stub'}:undefined);
 build.onResolve({filter:/^\.\/AcademicImportWorkspace$/},args=>args.importer.endsWith('LivePages.tsx')?{path:'workspace',namespace:'stub'}:undefined);
 build.onResolve({filter:/^\.\/actions$/},args=>args.importer.endsWith('/operations/OperationForm.tsx')?{path:'actions',namespace:'stub'}:undefined);
 build.onLoad({filter:/.*/,namespace:'stub'},args=>({loader:'js',resolveDir:process.cwd(),contents:args.path==='link'?'import React from "react";export default function Link(props){return React.createElement("a",props)}':args.path==='workspace'?'export default function Import(){return null} export function PublishAcademicVersion(){return null}':args.path==='actions'?'export async function academicOperationAction(){return {}}':args.path.endsWith('tenancy/context')?'export async function requireAcademicContext(){return window.ctx}':args.path.endsWith('operation-settings')?'export async function readOperationSettings(){return {available:true,values:{timeZone:"UTC"}}}':args.path.endsWith('shared/identity')?'export const fullName=()=>"Staff";export const resolveIdentities=async()=>new Map();':args.path.endsWith('registration-history')?'export const registrationAttemptHistory=async()=>new Map();':'export const registrationAudienceFilter=async()=>({});'}));
 }}]});
 const browser=await chromium.launch({channel:'chrome',headless:true});try{const page=await browser.newPage();await page.emulateMedia({colorScheme:'dark'});page.on('pageerror',error=>console.error(error.message));await page.route('http://timetable.test/**',r=>r.fulfill({contentType:'text/html',body:'<div id="root"></div>'}));await page.goto('http://timetable.test');await page.addScriptTag({content:'window.__name=v=>v;'});const global=await readFile('src/app/globals.css','utf8');const css=await postcss([tailwind()]).process(global,{from:'src/app/globals.css'});await page.addStyleTag({content:css.css});await page.addStyleTag({content:bundle.outputFiles.find(f=>f.path.endsWith('.css'))!.text});await page.addScriptTag({content:bundle.outputFiles.find(f=>f.path.endsWith('.js'))!.text});
 const form=page.getByRole('form',{name:'Timetable filters'});await form.waitFor();assert.equal(await form.getByRole('combobox').count(),3);for(const label of ['Programme','Level','Course code'])assert.equal(await form.getByRole('combobox',{name:label,exact:true}).count(),1);
 await page.getByRole('heading',{name:'Lecture timetable',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'CHE101 · LECTURE · Published',exact:true}).count(),0);assert.equal(await page.getByRole('combobox',{name:'Day',exact:true}).count(),0);assert.equal(await page.getByRole('combobox',{name:'Venue',exact:true}).count(),0);
 const where=await page.evaluate('window.where') as Record<string,unknown>;for(const removed of ['dayOfWeek','venue','startTime','endTime'])assert.equal(where[removed],undefined);assert.equal(where.courseId,'course');assert.equal(where.kind,'LECTURE');assert.match(JSON.stringify(where),/programmeId/);
 }finally{await browser.close();}
});
