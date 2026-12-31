import { it } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { parseCalendarImport } from '../calendar-import';
const columns=['Event','Semester','Start Date','End Date','Description'];
const semesters=[{id:'alpha',name:'Alpha'},{id:'omega',name:'Omega'}];
it('imports Excel and UTF-8 CSV using the same template and full semester names',async()=>{
 const cells=['Lectures commence','Alpha','2026-09-28','2026-09-28','Beginning of lectures'];
 const book=new ExcelJS.Workbook();book.addWorksheet('Events').addRows([columns,cells]);
 const xlsx=await parseCalendarImport(new File([new Uint8Array(await book.xlsx.writeBuffer())],'calendar.xlsx'),semesters);
 const csv=await parseCalendarImport(new File([[columns.join(','),cells.join(',')].join('\n')],'calendar.csv'),semesters);
 assert.equal(xlsx[0].semesterId,'alpha');assert.equal(csv[0].title,xlsx[0].title);assert.equal(csv[0].start,'2026-09-28T00:00:00.000Z');
});
it('rejects invalid rows atomically with the original row number',async()=>{
 const file=new File([[columns.join(','),'Valid,Alpha,2026-09-28,2026-09-28,Description','Invalid,Foreign,2026-09-28,2026-09-28,Description'].join('\n')],'events.csv');
 await assert.rejects(parseCalendarImport(file,semesters),/Row 3.*Unknown semester/);
});
it('permits session-wide events and rejects invalid calendar dates',async()=>{
 const csv=(row:string)=>new File([columns.join(',')+'\n'+row],'events.csv');
 assert.equal((await parseCalendarImport(csv('Convocation,,2026-09-28,2026-09-28,Description'),semesters))[0].semesterId,null);
 await assert.rejects(parseCalendarImport(csv('Invalid,,2026-02-31,2026-03-02,Description'),semesters),/Row 2/);
});
