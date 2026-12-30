import { NextResponse } from 'next/server';
import { assertSameOrigin } from '@/services/institutions/admin';
import { requireAcademicContext } from '@/services/e-learning/tenancy/context';
import { startCalendarUpload, calendarBucket } from '@/services/e-learning/academic-operations/documents';
import { createSignedDownloadUrl } from '@/lib/storage/supabase-storage';
import { safeFileName } from '@/lib/course-materials/config';
import { ServiceError, notFound } from '@/lib/service-error';
const headers={'Cache-Control':'private, no-store'};
export async function POST(request:Request){try{assertSameOrigin(request);const ctx=await requireAcademicContext(['dapu'],'EDIT_OPERATIONS');const body=await request.json();return NextResponse.json(await startCalendarUpload(ctx,String(body.sessionId),String(body.semesterId),String(body.name),Number(body.size)),{headers});}catch(e){return failure(e);}}
export async function GET(request:Request){try{
 const ctx=await requireAcademicContext();const q=new URL(request.url).searchParams;
 if(q.has('template'))throw notFound('Calendars use PDF or Word documents.');
 const calendar=await ctx.db.academicCalendar.findUnique({where:{id:q.get('id')||''}});if(!calendar)throw notFound();
 let path=calendar.documentPath;let name=calendar.documentName;
 if(ctx.role!=='dapu'&&calendar.status!=='PUBLISHED'){
  const published=await ctx.db.academicOperationChange.findFirst({where:{entityKey:calendar.id,kind:'CALENDAR',action:'PUBLISH'},orderBy:{createdAt:'desc'}});
  if(!published)throw notFound();const snapshot=published.after as {documentPath?:string;documentName?:string}|null;path=snapshot?.documentPath??null;name=snapshot?.documentName??null;
 }
 if(q.get('revision')){const revision=await ctx.db.academicOperationChange.findFirst({where:{id:q.get('revision')!,entityKey:calendar.id,kind:'CALENDAR',...(ctx.role==='dapu'?{}:{action:'PUBLISH'})}});if(!revision)throw notFound();const snapshot=revision.after as {documentPath?:string;documentName?:string}|null;path=snapshot?.documentPath??null;name=snapshot?.documentName??null;}
 if(!path)throw notFound('No calendar document uploaded.');const location=await createSignedDownloadUrl(calendarBucket(),path,q.has('download')||path.endsWith('.docx')?safeFileName(name||`Academic-calendar.${path.split('.').pop()}`):null);
 // Keep a local signed path relative so localhost/127.0.0.1 aliases retain the browser's authenticated origin.
 return new Response(null,{status:307,headers:{...headers,Location:location}});
 }catch(e){return failure(e);}}
function failure(e:unknown){return NextResponse.json({error:e instanceof ServiceError?e.message:'Calendar document could not be accessed.'},{status:e instanceof ServiceError?e.status:500,headers});}
