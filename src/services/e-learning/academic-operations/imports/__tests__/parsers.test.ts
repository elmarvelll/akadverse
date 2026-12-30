import '@tests/helpers/env';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ExcelJS from 'exceljs';
import { readImportTable } from '../../../courses/tabular-import-file';
import { readAcademicWorkbook, validateMetadata } from '../workbook';
import { parseTimetable, timeInterval } from '../timetable-parser';
import { parseCalendar, excelDate, traditionalDateRange, localMidnight, nextDate, CALENDAR_HEADERS } from '../calendar-parser';
import { resolveTimetable, type ScheduleLookups } from '../timetable-resolution';
import { signPreview, verifyPreview } from '../preview-token';
import { assertDapuCapability, delegationCapabilities, delegatedRouteAllowed } from '@/lib/academic/dapu-capabilities';

const file = async (book: ExcelJS.Workbook) => new File([new Uint8Array(await book.xlsx.writeBuffer())], 'test.xlsx');
async function grid() { const book = new ExcelJS.Workbook(); for (const day of ['Monday','Tuesday','Wednesday','Thursday','Friday']) book.addWorksheet(day).addRow(['Building','Venue','08:00-09:00','09:00-10:00','10:00-11:00']); return book; }
const fixture = async (name:string) => readAcademicWorkbook(new File([await readFile(`tests/fixtures/dapu/${name}`)], name));
it('parses all supplied fixtures and resolves the exact curriculum allocations, venues and physical meetings', async () => {
 const headers=['course code','course title','credit units','owning department','programme','level','semester','course type'];
 const table=await readImportTable(new File([await readFile('tests/fixtures/dapu/curriculum.csv')],'curriculum.csv'),headers,{recordName:'allocation'});
 const rows=table.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r.cells[i]])));
 for (const [semester,meetings,allocations,venues,events] of [['Alpha',153,294,20,22],['Omega',134,280,23,16]] as const) {
  const input = await fixture(`AkadVerse_Timetable_${semester}_2026-2027.xlsx`);
  const timetable = parseTimetable(input); assert.equal(timetable.meetings.length,meetings);assert.deepEqual(timetable.issues,[]);
  const matching=rows.filter(r=>r.semester===semester), names=[...new Set(rows.map(r=>r.programme))];
  const lookups:ScheduleLookups={courses:[...new Set(rows.map(r=>r['course code']))].map(code=>({id:code,code,title:code})),programmes:names.map(name=>({id:name,code:name,name})),allocations:matching.map((r,i)=>({id:String(i),courseId:r['course code'],programmeId:r.programme,level:Number(r.level),courseType:r['course type']})),teachers:[]};
  const resolved=resolveTimetable(timetable.meetings,lookups);
  assert.deepEqual(resolved.issues.filter(i=>i.severity==='ERROR'),[]);assert.equal(resolved.meetings.length,meetings);
  assert.equal(resolved.meetings.reduce((n,m)=>n+m.audienceIds.length,0),allocations);assert.equal(new Set(resolved.meetings.map(m=>m.venueKey)).size,venues);
  const calendar=parseCalendar(await fixture(`AkadVerse_Academic_Calendar_${semester}_2026-2027.xlsx`));assert.equal(calendar.events.length,events);assert.deepEqual(calendar.issues,[]);
 }
});
it('coalesces repeated and merged cells, permits adjacency and does not merge across breaks', async()=>{
 const book=await grid(), sheet=book.worksheets[0];sheet.addRow(['Building','Room','ABC101','ABC101','BREAK TIME']);sheet.addRow(['Building','Other','ABC102','ABC102','ABC103']);sheet.mergeCells('C3:D3');
 const result=parseTimetable(await readAcademicWorkbook(await file(book)));assert.deepEqual(result.issues,[]);assert.equal(result.meetings.length,3);assert.equal(result.meetings[0].endMinutes,600);assert.equal(result.meetings[1].merged,true);
 assert.deepEqual(timeInterval('8:00 AM – 9:30 AM'),{start:480,end:570});
 for(const input of ['09:00-08:00','24:01-25:00','8:00-9:00PM','bad'])assert.throws(()=>timeInterval(input));
});
it('blocks overlapping headers, missing venues, cross-row merges and unsupported sheets',async()=>{
 const book=await grid(),sheet=book.worksheets[0];sheet.getCell('D1').value='08:30-09:30';sheet.addRow(['Building','','ABC101']);sheet.addRow(['Building','Room','ABC101']);sheet.addRow(['Building','Other','']);sheet.mergeCells('C3:C4');book.addWorksheet('Unknown').addRow(['Data']);
 const result=parseTimetable(await readAcademicWorkbook(await file(book)));assert.ok(result.issues.some(i=>/overlap/i.test(i.message)));assert.ok(result.issues.some(i=>/venue/i.test(i.message)));assert.ok(result.issues.some(i=>/cross venue/i.test(i.message)));assert.ok(result.issues.some(i=>/worksheet/i.test(i.message)));
});
it('rejects formula objects, external links, disguised files and oversized workbooks',async()=>{
 const book=await grid();book.worksheets[0].addRow(['Building','Room',{formula:'1+1',result:2}]);await assert.rejects(readAcademicWorkbook(await file(book)),/formulas/i);
 const other=await grid();other.worksheets[0].addRow(['Building','Room',{text:'x',hyperlink:'https://example.com'}]);await assert.rejects(readAcademicWorkbook(await file(other)),/external|links/i);
 await assert.rejects(readAcademicWorkbook(new File(['bad'],'wrong.csv')),/xlsx/);await assert.rejects(readAcademicWorkbook(new File([new Uint8Array(2*1024*1024+1)],'large.xlsx')),/2 MB/);
});
it('requires explicit destination confirmation and blocks contradictory semester metadata',()=>{
 const target={sessionName:'2026/2027',startYear:2026,endYear:2027,semesterName:'Alpha',timeZone:'Africa/Lagos'};
 assert.throws(()=>validateMetadata({},target,false),/confirm/i);validateMetadata({},target,true);
 assert.throws(()=>validateMetadata({session:'2025/2026',semester:'Alpha'},target,true),/session/);assert.throws(()=>validateMetadata({session:'2026/2027',semester:'Omega'},target,true),/semester/);
});
it('handles strict date systems, date ranges and local end-exclusive deadlines',async()=>{
 assert.equal(excelDate(61),'1900-03-01');assert.equal(excelDate(0,true),'1904-01-01');assert.throws(()=>excelDate(60));assert.throws(()=>excelDate('2026-02-30'));assert.throws(()=>excelDate('04/10/2026'));
 assert.deepEqual(traditionalDateRange('4–8 October 2026'),['2026-10-04','2026-10-08']);assert.throws(()=>traditionalDateRange('31 December – 2 January'));
 assert.equal(localMidnight(nextDate('2026-12-31'),'Africa/Lagos').toISOString(),'2026-12-31T23:00:00.000Z');
 const book=new ExcelJS.Workbook(),sheet=book.addWorksheet('Calendar');sheet.addRow(CALENDAR_HEADERS);sheet.addRow([1,'Activity','2026-10-04','2026-10-04','','ALL','GENERAL','','PROPOSED']);sheet.addRow([2,'Activity','2026-10-04','2026-10-04','','ALL','GENERAL','','PROPOSED']);sheet.addRow([3,'Different','2026-10-04','2026-10-04','','ALL','GENERAL','','PROPOSED']);
 const parsed=parseCalendar(await readAcademicWorkbook(await file(book)));assert.equal(parsed.events.length,2);assert.equal(parsed.issues.length,1);assert.match(parsed.issues[0].message,/Duplicate/);
});
it('ties expiring previews to the actor, tenant, semester, content and revisions',()=>{
 const expected={actor:'a',institution:'i',session:'s',semester:'sem',revision:'r',artifactRevision:'v',fileHash:'hash',proposalHash:'p',kind:'TIMETABLE' as const};
 const token=signPreview(expected);assert.ok(verifyPreview(token,expected).nonce);
 for(const override of [{actor:'other'},{institution:'other'},{semester:'other'},{revision:'other'},{proposalHash:'other'}])assert.throws(()=>verifyPreview(token,{...expected,...override}));
 assert.throws(()=>verifyPreview(token+'x',expected));
});
it('defaults Teams to read-only and never grants management permissions',()=>{
 assert.deepEqual(delegationCapabilities('VIEW_ONLY',true),['VIEW']);assert.deepEqual(delegationCapabilities('OPERATOR',true),['VIEW','EDIT_OPERATIONS','PUBLISH_OPERATIONS']);
 const delegate={role:'dapu',delegated:true,capabilities:['VIEW','EDIT_OPERATIONS']};assert.throws(()=>assertDapuCapability(delegate,'PUBLISH_OPERATIONS'));assert.throws(()=>assertDapuCapability(delegate,'MANAGE_TEAMS'));
 assert.equal(delegatedRouteAllowed('/dapu/e-learning/teams','GET',delegate.capabilities),false);assert.equal(delegatedRouteAllowed('/dapu/e-learning/timetables','POST',delegate.capabilities),true);assert.equal(delegatedRouteAllowed('/dapu/e-learning/sessions-semesters','POST',delegate.capabilities),false);
});

it('accepts arbitrary free-text venues without registry approval or room-clash checks',()=>{
 const lookups:ScheduleLookups={courses:[{id:'one',code:'ABC101',title:'One'},{id:'two',code:'XYZ101',title:'Two'}],programmes:[{id:'p1',code:'P1',name:'One'},{id:'p2',code:'P2',name:'Two'}],allocations:[{id:'a1',courseId:'one',programmeId:'p1',level:100,courseType:'COMPULSORY'},{id:'a2',courseId:'two',programmeId:'p2',level:100,courseType:'COMPULSORY'}],teachers:[]};
 const result=resolveTimetable([{day:'MONDAY',building:'',venue:'EI Lab renamed',code:'ABC101',qualifiers:[],startMinutes:480,endMinutes:540,source:'Monday!C2',raw:'ABC101'},{day:'MONDAY',building:'',venue:'EI Lab renamed',code:'XYZ101',qualifiers:[],startMinutes:480,endMinutes:540,source:'Monday!C3',raw:'XYZ101'}],lookups);
 assert.equal(result.meetings.length,2);assert.deepEqual(result.issues.filter(i=>i.severity==='ERROR'),[]);assert.equal(result.issues.some(i=>/venue|approval/i.test(i.message)),false);
});

it('accepts Saturday and Sunday meetings without optional teaching-day configuration',async()=>{
 const book=await grid();for(const day of ['Saturday','Sunday']){const sheet=book.addWorksheet(day);sheet.addRow(['Building','Venue','08:00-09:00']);sheet.addRow(['Engineering','LT1','ABC101']);}
 const result=parseTimetable(await readAcademicWorkbook(await file(book)));assert.deepEqual(result.issues,[]);assert.deepEqual(result.meetings.map(meeting=>meeting.day),['SATURDAY','SUNDAY']);
});

it('allows the same course and audience to meet twice a week at different days and times',()=>{
 const lookups:ScheduleLookups={courses:[{id:'course',code:'CHE101',title:'Chemistry'}],programmes:[{id:'programme',code:'CHE',name:'Chemical Engineering'}],allocations:[{id:'allocation',courseId:'course',programmeId:'programme',level:100,courseType:'COMPULSORY'}],teachers:[{courseId:'course',userId:'lecturer'}]};
 const common={building:'',venue:'LT1',code:'CHE101',qualifiers:[],raw:'CHE101'};
 const result=resolveTimetable([{...common,day:'MONDAY',startMinutes:480,endMinutes:540,source:'Monday!C2'},{...common,day:'WEDNESDAY',startMinutes:660,endMinutes:720,source:'Wednesday!F2'}],lookups);
 assert.equal(result.meetings.length,2);assert.deepEqual(result.issues,[]);assert.deepEqual(result.meetings.map(meeting=>meeting.audienceIds),[['allocation'],['allocation']]);
});
