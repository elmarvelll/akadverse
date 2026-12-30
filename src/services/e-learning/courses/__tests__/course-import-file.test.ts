import { it } from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { courseImportWorkbook, readCourseImport } from "../course-import-file";
import { COURSE_IMPORT_HEADERS } from "../course-import-template";

it("downloads a real styled Excel workbook that can be filled and imported without changing headers", async () => {
  const bytes = await courseImportWorkbook();
  assert.equal(bytes[0], 0x50); assert.equal(bytes[1], 0x4b);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
  const sheet = workbook.worksheets[0];
  assert.equal(sheet.name, "Courses"); assert.equal(workbook.worksheets.length, 1);
  assert.deepEqual(COURSE_IMPORT_HEADERS.map((_, index) => sheet.getCell(1, index + 1).value), [...COURSE_IMPORT_HEADERS]);
  assert.equal(sheet.getCell("A1").font.bold, true);
  assert.ok(sheet.getCell("D1").note);
  sheet.getRow(2).values = [" cpe  405 ", "Computer architecture", 3, "cpe", "cen", "Optional description"];
  const file = new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "courses.xlsx");
  const [row] = await readCourseImport(file);
  assert.deepEqual(row, { line: 2, code: "CPE 405", title: "Computer architecture", creditUnits: 3, department: "CPE", programme: "CEN", description: "Optional description" });
});

it("supports CSV with quoted titles and multiline descriptions, including shared courses", async () => {
  const file = new File([`${COURSE_IMPORT_HEADERS.join(",")}\nCPE 405,"Computing, foundations",3,,,"First line\nSecond line"\n`], "courses.csv");
  const [row] = await readCourseImport(file);
  assert.equal(row.title, "Computing, foundations"); assert.equal(row.department, ""); assert.equal(row.programme, "");
  assert.equal(row.description, "First line\nSecond line");
});

it("rejects an empty template, wrong columns and formulas rather than storing invalid workbook content", async () => {
  await assert.rejects(readCourseImport(new File([await courseImportWorkbook()], "courses.xlsx")), /between 1 and 2,000 course rows/);
  await assert.rejects(readCourseImport(new File(["code,title\nA,Title"], "courses.csv")), /template columns/);
  const workbook = new ExcelJS.Workbook(); const sheet = workbook.addWorksheet("Courses");
  sheet.addRow([...COURSE_IMPORT_HEADERS]); sheet.addRow(["CPE 405", { formula: '"Computing"', result: "Computing" }, 3, "CPE", "", ""]);
  await assert.rejects(readCourseImport(new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "courses.xlsx")), /without formulas/);
});

it("accepts explicit zero units while keeping empty units invalid, and the Excel template allows zero", async () => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await courseImportWorkbook() as unknown as Parameters<typeof workbook.xlsx.load>[0]);
  const sheet = workbook.getWorksheet("Courses")!;
  assert.deepEqual(sheet.getCell("C2").dataValidation.formulae, [0, 30]);
  sheet.getRow(2).values = ["ZERO 101", "Zero-credit course", 0, "", "", ""];
  const [excel] = await readCourseImport(new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "zero.xlsx"));
  assert.equal(excel.creditUnits, 0);
  const csv = (units: string) => new File([`${COURSE_IMPORT_HEADERS.join(",")}\nZERO 101,Zero-credit course,${units},,,\n`], "zero.csv");
  assert.equal((await readCourseImport(csv("0")))[0].creditUnits, 0);
  assert.ok(Number.isNaN((await readCourseImport(csv("")))[0].creditUnits));
});
