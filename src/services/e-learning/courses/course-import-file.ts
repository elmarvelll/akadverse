import ExcelJS from "exceljs";
import { readImportTable, type ImportFile } from "./tabular-import-file";
import { COURSE_IMPORT_HEADERS } from "./course-import-template";

export type CourseImportRow = { line: number; code: string; title: string; creditUnits: number; department: string; programme: string; description: string };

export async function readCourseImport(file: ImportFile): Promise<CourseImportRow[]> {
  const rows = await readImportTable(file, COURSE_IMPORT_HEADERS, { recordName: "course", maxCellLength: 5000, collapseWhitespace: false });
  return rows.map(({ cells: [code, title, units, department, programme, description], line }) => ({
    line, code: code.replace(/\s+/g, " ").toUpperCase(), title, creditUnits: Number(units || NaN), department: department.toUpperCase(), programme: programme.toUpperCase(), description,
  }));
}

export async function courseImportWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "AkadVerse";
  const sheet = workbook.addWorksheet("Courses", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.addRow([...COURSE_IMPORT_HEADERS]);
  sheet.getRow(1).height = 28;
  sheet.getRow(1).eachCell(cell => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2563EB" } };
    cell.alignment = { vertical: "middle", wrapText: true };
  });
  [22, 48, 16, 25, 25, 65].forEach((width, i) => { sheet.getColumn(i + 1).width = width; });
  for (const column of [1, 2, 4, 5, 6]) sheet.getColumn(column).numFmt = "@";
  sheet.getColumn(3).numFmt = "0";
  const notes = [
    "Required. Institution course code, up to 40 characters. Codes are normalized to uppercase.",
    "Required. Course title, up to 300 characters.",
    "Required. Whole number from 0 to 30.",
    "Use an existing department code from Course Management. Leave blank when there is no owning department.",
    "Optional. Existing institution programme code. Leave blank for a course shared across programmes. If department is supplied, it must match the programme department.",
    "Optional. Description up to 5,000 characters. Existing courses are never overwritten by an import.",
  ];
  notes.forEach((note, i) => { sheet.getCell(1, i + 1).note = note; });
  sheet.getCell("C2").dataValidation = { type: "whole", operator: "between", formulae: [0, 30], allowBlank: true, showErrorMessage: true, errorTitle: "Invalid credit units", error: "Enter a whole number from 0 to 30." };
  sheet.autoFilter = "A1:F1";
  return new Uint8Array(await workbook.xlsx.writeBuffer());
}
