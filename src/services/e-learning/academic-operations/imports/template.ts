import ExcelJS from "exceljs";
import type { activeOperationPeriod } from "../active-period";
import { WEEKDAYS } from "./timetable-parser";
import { badRequest } from "@/lib/service-error";
export async function academicImportTemplate(kind: string, period: Awaited<ReturnType<typeof activeOperationPeriod>>) {
 if(kind!=="TIMETABLE")throw badRequest("Calendars use PDF or Word documents, not spreadsheet templates.");
 const book = new ExcelJS.Workbook();
 for (const day of WEEKDAYS) {
  const sheet=book.addWorksheet(day[0]+day.slice(1).toLowerCase());
  sheet.addRow(["Building","Venue",...Array.from({length:12},(_,i)=>`${String(i+8).padStart(2,"0")}:00-${String(i+9).padStart(2,"0")}:00`)]);
  sheet.addRow(["Optional building label","Enter venue text, e.g. LT1"]);sheet.getRow(1).font={bold:true};sheet.columns.forEach(column=>{column.width=22;});
 }
 const metadata=book.addWorksheet("Metadata");
 metadata.addRows([["Field","Value"],["Session",period.session.name],["Semester",period.semester.name],["Time zone",period.timeZone],["Semester starts",period.semester.startDate!.toISOString().slice(0,10)],["Semester ends",period.semester.endDate!.toISOString().slice(0,10)],["Format version","1"],
 ["Timetable syntax","CODE or CODE [PROGRAMME_CODE:100;OTHER_CODE:200]. Blank cells are free; BREAK TIME is not a class. Repeated adjacent codes coalesce."],
 ["Venues","Venue is plain display text, such as LT1 or EI Lab. No room registry, existence check or venue approval is used."],
 ["Workflow","Preview, resolve course and audience mapping issues, confirm a draft, then publish. Courses and staff are not created automatically."]]);
 metadata.getColumn(1).width=28;metadata.getColumn(2).width=100;
 return new Uint8Array(await book.xlsx.writeBuffer());
}
