import ExcelJS from "exceljs";
import { createHash } from "node:crypto";
import type { ImportFile } from "../../courses/tabular-import-file";
import { readAcademicWorkbook } from "./workbook";
import { badRequest } from "@/lib/service-error";

/** Existing row-list CSV is retained as an alternate calendar input only. */
export async function readCalendarWorkbook(file: ImportFile) {
  if (!/\.csv$/i.test(file.name)) return readAcademicWorkbook(file);
  if(file.size<=0||file.size>512*1024)throw badRequest("Choose a nonempty calendar CSV no larger than 512 KB.");
  const sourceHash=createHash('sha256').update(Buffer.from(await file.arrayBuffer())).digest('hex');
  const { readImportTable } = await import('../../courses/tabular-import-file');
  const { CALENDAR_HEADERS } = await import('./calendar-parser');
  let rows;
  try { rows = await readImportTable(file, CALENDAR_HEADERS.map(h=>h.toLowerCase()), {recordName:'calendar activity'}); }
  catch (canonicalError) {
    try {
      const old = await readImportTable(file, ['event','semester','start date','end date','description'], {recordName:'calendar activity'});
      const book = new ExcelJS.Workbook(), sheet=book.addWorksheet('Calendar'); sheet.addRow(CALENDAR_HEADERS);
      const semesters=[...new Set(old.map(r=>r.cells[1]).filter(Boolean))];
      if(semesters.length>1)throw badRequest('A calendar import must contain exactly one semester.');
      const meta=book.addWorksheet('Metadata');meta.addRow(['Field','Value']);if(semesters[0])meta.addRow(['Semester',semesters[0]]);
      old.forEach((r,i)=>sheet.addRow([i+1,r.cells[0],r.cells[2],r.cells[3]||r.cells[2],'','ALL','GENERAL','','UNVERIFIED']));
      return {...await readAcademicWorkbook(new File([new Uint8Array(await book.xlsx.writeBuffer())],file.name.replace(/\.csv$/i,'.xlsx'))),fileHash:sourceHash};
    } catch { throw canonicalError; }
  }
  const book = new ExcelJS.Workbook(), sheet=book.addWorksheet('Calendar');sheet.addRow(CALENDAR_HEADERS);rows.forEach(r=>sheet.addRow(r.cells));
  return {...await readAcademicWorkbook(new File([new Uint8Array(await book.xlsx.writeBuffer())],file.name.replace(/\.csv$/i,'.xlsx'))),fileHash:sourceHash};
}
