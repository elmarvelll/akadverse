import { randomUUID } from 'node:crypto';
import { readImportTable, type ImportFile } from '../courses/tabular-import-file';
import { eventInput } from './rules';
import { badRequest } from '@/lib/service-error';
export async function parseCalendarImport(file:ImportFile,semesters:{id:string;name:string}[]){
 const rows=await readImportTable(file,['event','semester','start date','end date','description'],{recordName:'calendar event'});
 const date=(value:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value)throw badRequest('Use YYYY-MM-DD dates.');return value+'T00:00:00Z';};
 return rows.map(({line,cells})=>{try{const [title,name,start,end,description]=cells;const sem=name?semesters.find(s=>s.name.toLowerCase()===name.toLowerCase()):null;if(name&&!sem)throw badRequest('Unknown semester name.');return eventInput({id:randomUUID(),semesterId:sem?.id??null,title,description,category:'Other',start:date(start),end:date(end||start),allDay:true,cancelled:false},semesters.map(s=>s.id));}catch(e){throw badRequest(`Row ${line}: ${e instanceof Error?e.message:'Invalid event'}`);}});
}
