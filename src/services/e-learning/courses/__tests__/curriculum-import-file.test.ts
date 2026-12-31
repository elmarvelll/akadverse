import { it } from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { readCurriculumImport, IMPORT_HEADERS, IMPORT_TEMPLATE, IMPORT_MAX_BYTES } from "../curriculum-import-file";
import { allocationType, assertCurriculumDapu, curriculumMetadata } from "../curriculum-management.service";
import { operationalCurriculum } from "@/services/e-learning/shared/curriculum/operational-context";

const csv = (body: string) => new File([IMPORT_TEMPLATE + body], "allocations.csv");
it("reads quoted UTF-8 CSV and normalizes course identifiers and course types", async () => {
  const [row] = await readCurriculumImport(csv('"CSC 101","Computing, foundations",3,cs,csc,100,Autumn,core\r\n'));
  assert.equal(row.title, "Computing, foundations"); assert.equal(row.department, "CS"); assert.equal(row.programme, "csc"); assert.equal(row.courseType, "COMPULSORY"); assert.equal(row.creditUnits, 3);
});
it("reads a real Excel workbook using the same template columns", async () => {
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Allocations");
  sheet.addRow(IMPORT_HEADERS); sheet.addRow(["CSC 101", "Computing", 3, "CS", "CSC", 100, "Autumn", "CORE"]);
  const buffer = await book.xlsx.writeBuffer();
  const rows = await readCurriculumImport(new File([new Uint8Array(buffer)], "allocations.xlsx"));
  assert.equal(rows.length, 1); assert.equal(rows[0].semester, "Autumn");
});
it("rejects formulas, multiple populated worksheets, malformed files, oversized files and wrong headers", async () => {
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Allocations");
  sheet.addRow(IMPORT_HEADERS); sheet.addRow(["CSC 101", { formula: '"Computing"', result: "Computing" }, 3, "CS", "CSC", 100, "Autumn", "CORE"]);
  await assert.rejects(readCurriculumImport(new File([new Uint8Array(await book.xlsx.writeBuffer())], "allocations.xlsx")), /without formulas/);
  sheet.getCell("B2").value = "Computing"; book.addWorksheet("More").addRow(["Unexpected"]);
  await assert.rejects(readCurriculumImport(new File([new Uint8Array(await book.xlsx.writeBuffer())], "allocations.xlsx")), /exactly one/);
  await assert.rejects(readCurriculumImport(new File(["not a zip"], "allocations.xlsx")), /invalid/);
  await assert.rejects(readCurriculumImport(new File(["x".repeat(IMPORT_MAX_BYTES + 1)], "allocations.csv")), /512 KB/);
  await assert.rejects(readCurriculumImport(new File(["wrong,headers\n"], "allocations.csv")), /template columns/);
  await assert.rejects(readCurriculumImport(csv('"unclosed')), /malformed/);
  await assert.rejects(readCurriculumImport(new File(["old"], "allocations.xls")), /Legacy .xls/);
});
it("checks curriculum metadata, allocation vocabulary and DAPU permissions", () => {
  assert.deepEqual(curriculumMetadata({ name: " New ", source: " Official " }), { name: "New", description: null, source: "Official" });
  assert.throws(() => curriculumMetadata({ name: " " }), /name/);
  assert.equal(allocationType("COMPULSORY"), "CORE");
  assert.equal(allocationType(" compulsory "), "CORE");
  assert.equal(allocationType("CORE"), "CORE");
  assert.throws(() => allocationType("REQUIRED"), /COMPULSORY/);
  assert.equal(allocationType("ELECTIVE"), "ELECTIVE");
  assertCurriculumDapu({ role: "dapu" });
  for (const role of ["student", "faculty", "hod"] as const) assert.throws(() => assertCurriculumDapu({ role }), /Only DAPU/);
});
it("prevents reusable blueprints entering existing operational teaching workflows", () => {
  assert.throws(() => operationalCurriculum({ programmeId: null, semesterId: null, academicSessionId: null }), /no operational academic context/);
  assert.equal(operationalCurriculum({ programmeId: "p", semesterId: "s", academicSessionId: "a" }).semesterId, "s");
});

it("preserves explicit zero units in curriculum imports without treating a missing value as zero", async () => {
  const file = (units: string) => new File([`${IMPORT_HEADERS.join(",")}\nZERO 101,Zero-credit course,${units},CS,CSC,100,Autumn,CORE\n`], "zero.csv");
  assert.equal((await readCurriculumImport(file("0")))[0].creditUnits, 0);
  assert.ok(Number.isNaN((await readCurriculumImport(file("")))[0].creditUnits));
});

it("uses programme name headers and Compulsory wording while accepting the legacy header", async () => {
  assert.ok(IMPORT_HEADERS.includes("programme name"));
  const body = 'NAMED 101,Named programme course,0,CS,"Computer Science",100,Autumn,compulsory\n';
  const [row] = await readCurriculumImport(csv(body));
  assert.equal(row.programme, "Computer Science"); assert.equal(row.courseType, "COMPULSORY");
  const oldHeader = IMPORT_TEMPLATE.replace("programme name", "programme");
  const [legacy] = await readCurriculumImport(new File([oldHeader + body.replace("compulsory", "CORE")], "legacy.csv"));
  assert.equal(legacy.programme, "Computer Science"); assert.equal(legacy.courseType, "COMPULSORY");
});
