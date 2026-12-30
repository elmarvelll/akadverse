import { isLocalStorage, localReadObjectPrefix } from "@/lib/storage/local-storage";
import { createSignedUploadUrl, createSignedDownloadUrl, getObjectSize } from '@/lib/storage/supabase-storage';
import { randomUUID } from 'node:crypto';
import JSZip from 'jszip';
import type { AcademicContext } from '../tenancy/context';
import { assertDapu, withAcademicPeriod } from '../academic-administration/periods.service';
import { badRequest } from '@/lib/service-error';
import { activeOperationPeriod } from './active-period';
import { assertDapuCapability } from '@/lib/academic/dapu-capabilities';
import { CALENDAR_MAX_BYTES, CALENDAR_DOCUMENT_MIME, calendarDocumentExtension } from './calendar-document-types';
import { checkWorkbookArchive } from '../courses/tabular-import-file';
export const calendarBucket=()=>process.env.SUPABASE_COURSE_MATERIALS_BUCKET||'Akadverdse documents';
export async function startCalendarUpload(ctx:AcademicContext,sessionId:string,semesterId:string,name:string,size:number){
 assertDapu(ctx);assertDapuCapability(ctx,'EDIT_OPERATIONS');const extension=calendarDocumentExtension(name);
 if(!extension||!Number.isInteger(size)||size<=0||size>CALENDAR_MAX_BYTES)throw badRequest('Choose a PDF or Word (.docx) document no larger than 8 MB.');
 await withAcademicPeriod(ctx,async tx=>{await activeOperationPeriod({...ctx,db:tx},sessionId,semesterId);});
 const path=`academic-calendars/${ctx.institutionId}/${sessionId}/${semesterId}/${randomUUID()}.${extension}`;
 return {...await createSignedUploadUrl(calendarBucket(),path),contentType:CALENDAR_DOCUMENT_MIME[extension]};
}
export async function verifyCalendarDocument(ctx:AcademicContext,sessionId:string,semesterId:string,path:string){
 const prefix=`academic-calendars/${ctx.institutionId}/${sessionId}/${semesterId}/`;
 if(!path.startsWith(prefix)||!/^[a-f0-9-]+\.(pdf|docx)$/.test(path.slice(prefix.length)))throw badRequest('Invalid document path.');
 const extension=calendarDocumentExtension(path)!;
 const size=await getObjectSize(calendarBucket(),path);if(!size||size>CALENDAR_MAX_BYTES)throw badRequest('The uploaded document is missing or exceeds 8 MB.');
 const limit=extension==='pdf'?5:size;
 let bytes:Buffer;
 if(isLocalStorage()) bytes=await localReadObjectPrefix(calendarBucket(),path,limit);
 else {
  const url=await createSignedDownloadUrl(calendarBucket(),path,null);
  const response=await fetch(url,{headers:{Range:`bytes=0-${limit-1}`},cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!response.ok||!response.body)throw badRequest('The document could not be verified.');
  if(response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!==CALENDAR_DOCUMENT_MIME[extension]){await response.body.cancel();throw badRequest(`The stored document must be served as ${CALENDAR_DOCUMENT_MIME[extension]}.`);}
  const reader=response.body.getReader(),chunks:Buffer[]=[];let count=0;
  try {while(count<limit){const result=await reader.read();if(result.done)break;const chunk=Buffer.from(result.value).subarray(0,limit-count);chunks.push(chunk);count+=chunk.length;}}finally{await reader.cancel();}
  bytes=Buffer.concat(chunks);
 }
 if(extension==='pdf'){if(bytes.toString('latin1')!=='%PDF-')throw badRequest('The uploaded document is not a PDF.');return;}
 try {
  checkWorkbookArchive(bytes);
  const zip=await JSZip.loadAsync(bytes);
  if(!zip.file('[Content_Types].xml')||!zip.file('word/document.xml')||Object.keys(zip.files).some(name=>/vbaProject\.bin$/i.test(name)))throw Error('Invalid Word document');
 }catch{throw badRequest('The uploaded document is not a valid Word (.docx) document. Save it as .docx without macros.');}
}
