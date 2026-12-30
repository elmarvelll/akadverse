"use client";
import { useRef, useState, useTransition } from 'react';
import OperationForm from './OperationForm';
import { field } from '../components/PageParts';
import { AnimatedDisclosure } from '../components/MotionPrimitives';
import { CALENDAR_MAX_BYTES, calendarDocumentExtension } from '@/services/e-learning/academic-operations/calendar-document-types';
import styles from './operations.module.css';
export default function CalendarEditor({sessionId,semesterId,calendar}:{sessionId:string;semesterId:string;calendar:{title:string;updatedAt:string;documentName:string|null;documentPath:string|null;status?:string}|null}) {
 const input=useRef<HTMLInputElement>(null);
 const [document,setDocument]=useState({path:'',name:calendar?.documentName??''}),[error,setError]=useState('');const [pending,start]=useTransition();
 return <AnimatedDisclosure title={calendar?.status==='PUBLISHED'?'Replace published calendar document':'Upload academic calendar'} description="Upload the official PDF or Word (.docx) document, save a draft, then publish it for institutional users. Operational timelines are configured separately.">
 <div className="mb-4 space-y-3"><input ref={input} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" aria-label="Academic calendar document" className="sr-only" disabled={pending} onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!calendarDocumentExtension(file.name)||file.size<=0||file.size>CALENDAR_MAX_BYTES){setError('Choose a PDF or Word (.docx) document no larger than 8 MB.');return;}start(async()=>{setError('');try{const response=await fetch('/api/e-learning/academic-calendar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,semesterId,name:file.name,size:file.size})});const result=await response.json();if(!response.ok)throw Error(result.error);const upload=await fetch(result.uploadUrl,{method:'PUT',headers:{'Content-Type':result.contentType},body:file});if(!upload.ok)throw Error('Document upload failed.');setDocument({path:result.path,name:file.name});}catch(error){setError(error instanceof Error?error.message:'Upload failed.');}});}}/>
 <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4"><button className={styles.fileButton} type="button" disabled={pending} onClick={()=>input.current?.click()}>{pending?'Uploading…':'Select calendar document'}</button><span className="break-all text-xs text-gray-600" aria-live="polite">{document.name||'PDF or Word (.docx) · Maximum 8 MB'}</span></div>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}</div>
 <OperationForm disabled={pending||!document.path&&!calendar?.documentPath} operation="calendar-document" requireReason={false} confirmationTitle="Save this calendar document?" confirmLabel="Yes, save document" sessionId={sessionId} semesterId={semesterId} updatedAt={calendar?.updatedAt} label="Save calendar document">
 <input type="hidden" name="documentPath" value={document.path}/><input type="hidden" name="documentName" value={document.name}/>
 <label className="block text-sm">Calendar title<input className={field} name="title" defaultValue={calendar?.title??'Institutional Academic Calendar'} required maxLength={200}/></label>
 <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="publish" value="yes" defaultChecked={calendar?.status==='PUBLISHED'}/>Publish this document for students and faculty</label>
 </OperationForm></AnimatedDisclosure>;
}
