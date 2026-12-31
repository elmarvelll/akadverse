import '@tests/helpers/env';
import { before, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { forbidden } from '@/lib/service-error';
import type { AcademicContext } from '../../tenancy/context';
let size:number|null=1024;let payload='%PDF-1.7';let contentType='application/pdf';
mock.module('@/lib/storage/supabase-storage',{namedExports:{createSignedUploadUrl:async(_bucket:string,path:string)=>({path,uploadUrl:'https://storage.example.test/upload'}),createSignedDownloadUrl:async()=> 'https://storage.example.test/read',getObjectSize:async()=>size}});
mock.module('../../academic-administration/periods.service',{namedExports:{assertDapu:(ctx:AcademicContext)=>{if(ctx.role!=='dapu')throw forbidden();},withAcademicPeriod:async(_ctx:AcademicContext,fn:(tx:unknown)=>unknown)=>fn({academicSession:{findUnique:async()=>({id:'session',isActive:true,completedAt:null})}})}});
mock.module('../active-period',{namedExports:{activeOperationPeriod:async()=>({})}});
let documents:typeof import('../documents');
before(async()=>{documents=await import('../documents');});
const ctx={institutionId:'school',role:'dapu'} as AcademicContext;
it('issues unique institution/session-qualified PDF upload paths',async()=>{const a=await documents.startCalendarUpload(ctx,'session','semester','Calendar.pdf',1024);const b=await documents.startCalendarUpload(ctx,'session','semester','Calendar.pdf',1024);assert.match(a.path,/^academic-calendars\/school\/session\/semester\/[a-f0-9-]+\.pdf$/);assert.notEqual(a.path,b.path);});
it('refuses unauthorized uploads, unsupported documents and excessive sizes',async()=>{await assert.rejects(documents.startCalendarUpload({...ctx,role:'faculty'},'session','semester','a.pdf',1024));await assert.rejects(documents.startCalendarUpload(ctx,'session','semester','a.xlsx',1024));await assert.rejects(documents.startCalendarUpload(ctx,'session','semester','a.pdf',11*1024*1024));});
it('checks ownership, storage size and real PDF signature before attachment',async()=>{
 const fetchMock=mock.method(globalThis,'fetch',async()=>new Response(payload,{headers:{'Content-Type':contentType}}));
 const path='academic-calendars/school/session/semester/abcdef.pdf';
 try{await documents.verifyCalendarDocument(ctx,'session','semester',path);await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester','academic-calendars/foreign/session/abcdef.pdf'));size=null;await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester',path));size=1024;payload='not pdf';await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester',path),/not a PDF/);payload='%PDF-1.7';contentType='text/html';await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester',path),/application\/pdf/);}finally{fetchMock.mock.restore();}
});

it('inspects private local PDF bytes without making an unauthenticated HTTP request',async()=>{
 const fs=await import('node:fs/promises'),os=await import('node:os'),path=await import('node:path');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'akadverse-calendar-'));
 const previous={driver:process.env.STORAGE_DRIVER,root:process.env.LOCAL_STORAGE_DIR};
 process.env.STORAGE_DRIVER='local';process.env.LOCAL_STORAGE_DIR=dir;size=1024;
 const bucket=process.env.SUPABASE_COURSE_MATERIALS_BUCKET||'course-materials';
 const object='academic-calendars/school/session/semester/abcdef.pdf',file=path.join(dir,bucket,object);
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'%PDF-1.7');
 const fetchMock=mock.method(globalThis,'fetch',async()=>{throw Error('Local validation must not call HTTP');});
 try{await documents.verifyCalendarDocument(ctx,'session','semester',object);assert.equal(fetchMock.mock.callCount(),0);await fs.writeFile(file,'not pdf');await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester',object),/not a PDF/);}finally{fetchMock.mock.restore();if(previous.driver===undefined)delete process.env.STORAGE_DRIVER;else process.env.STORAGE_DRIVER=previous.driver;if(previous.root===undefined)delete process.env.LOCAL_STORAGE_DIR;else process.env.LOCAL_STORAGE_DIR=previous.root;await fs.rm(dir,{recursive:true,force:true});}
});

it('uploads Word documents with the canonical MIME type and rejects renamed non-Word archives',async()=>{
 const uploaded=await documents.startCalendarUpload(ctx,'session','semester','Calendar.docx',1024);assert.match(uploaded.path,/\.docx$/);assert.equal(uploaded.contentType,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
 const {default:JSZip}=await import('jszip');const zip=new JSZip();zip.file('[Content_Types].xml','<Types/>');zip.file('word/document.xml','<document/>');let data=await zip.generateAsync({type:'nodebuffer'});size=data.length;
 const fetchMock=mock.method(globalThis,'fetch',async()=>new Response(new Uint8Array(data),{headers:{'Content-Type':uploaded.contentType}}));
 try {await documents.verifyCalendarDocument(ctx,'session','semester',uploaded.path);const wrong=new JSZip();wrong.file('xl/workbook.xml','<workbook/>');data=await wrong.generateAsync({type:'nodebuffer'});size=data.length;await assert.rejects(documents.verifyCalendarDocument(ctx,'session','semester',uploaded.path),/valid Word/i);}finally{fetchMock.mock.restore();}
});
