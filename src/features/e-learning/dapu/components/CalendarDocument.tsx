"use client";
import { useState } from 'react';
import { calendarDocumentExtension } from '@/services/e-learning/academic-operations/calendar-document-types';
export default function CalendarDocument({ id, name, revision }: { id: string; name: string; revision?: string }) {
 const [preview,setPreview]=useState(false);
 const url=`/api/e-learning/academic-calendar?${new URLSearchParams({id,...(revision?{revision}:{})})}`;
 const pdf=calendarDocumentExtension(name)==='pdf';
 const control='inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600';
 return <section className="space-y-3" aria-label="Official academic calendar document"><p className="break-all text-sm text-gray-700">{name}</p><div className="flex flex-wrap gap-3">{pdf&&<button type="button" className={control} aria-expanded={preview} onClick={()=>setPreview(value=>!value)}>{preview?'Hide preview':'Preview PDF'}</button>}<a className={control} href={`${url}&download=1`}>Download calendar</a><a className={control} href={url} target="_blank" rel="noreferrer">{pdf?'Open PDF':'Open Word document'}</a></div>{preview&&pdf&&<iframe src={url} title="Academic calendar PDF preview" className="h-[65vh] w-full rounded-xl border border-gray-200"/>}{!pdf&&<p className="text-xs text-gray-500">Download this Word document to view it in Word or another compatible application.</p>}</section>;
}
