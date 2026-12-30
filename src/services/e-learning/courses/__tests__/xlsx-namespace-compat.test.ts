import { it } from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { readCourseImport } from "../course-import-file";
import { COURSE_IMPORT_HEADERS } from "../course-import-template";
import { readCurriculumImport, IMPORT_HEADERS } from "../curriculum-import-file";
import { normalizeSpreadsheetNamespaces } from "../xlsx-namespace-compat";

const mainNamespace = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";

async function exportedWorkbook(book: ExcelJS.Workbook, { prefix = "x", absoluteNotes = true, cdata = false } = {}) {
  const zip = await JSZip.loadAsync(await book.xlsx.writeBuffer());
  for (const entry of Object.values(zip.files)) {
    if (entry.dir) continue;
    if (/^xl\/.*\.xml$/.test(entry.name)) {
      let xml = await entry.async("string");
      if (xml.includes(`xmlns="${mainNamespace}"`) && prefix) {
        // Fixture transformation only: ExcelJS emits unprefixed spreadsheet tags.
        xml = xml.replace(`xmlns="${mainNamespace}"`, `xmlns:${prefix}="${mainNamespace}"`).replace(/<(\/?)([A-Za-z_][\w.-]*)(?=[\s/>])/g, `<$1${prefix}:$2`);
        if (cdata && entry.name === "xl/sharedStrings.xml") xml = xml.replace("Literal x:course &lt;x:c&gt; &amp; text", "<![CDATA[Literal x:course <x:c> & text]]>");
        zip.file(entry.name, xml);
      }
    }
    if (absoluteNotes && /^xl\/worksheets\/_rels\/.*\.rels$/.test(entry.name)) {
      const xml = (await entry.async("string")).replace('Target="../comments1.xml"', 'Target="/xl/comments1.xml"').replace('Target="../drawings/vmlDrawing1.vml"', 'Target="/xl/drawings/vmldrawing.vml"');
      zip.file(entry.name, xml);
    }
  }
  if (absoluteNotes && zip.file("xl/drawings/vmlDrawing1.vml")) {
    zip.file("xl/drawings/vmldrawing.vml", await zip.file("xl/drawings/vmlDrawing1.vml")!.async("nodebuffer"));
    zip.remove("xl/drawings/vmlDrawing1.vml");
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

function catalogue() {
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Courses");
  sheet.addRow([...COURSE_IMPORT_HEADERS]);
  sheet.getCell("A1").note = "Course code guidance";
  sheet.addRow(["ZERO 101", "Literal x:course <x:c> & text", 0, "CS", "CSC", 'Description with "quotes", & and\nnewlines']);
  return { book, sheet };
}
const upload = (bytes: Buffer) => new File([new Uint8Array(bytes)], "exported.xlsx");

it("reads valid prefixed spreadsheet XML and absolute note/VML relationships without changing cell data", async () => {
  for (const prefix of ["x", "spreadsheet"]) {
    const { book } = catalogue();
    const bytes = await exportedWorkbook(book, { prefix, cdata: true });
    // Reproduce the underlying ExcelJS incompatibility rather than a fabricated importer error.
    await assert.rejects(new ExcelJS.Workbook().xlsx.load(bytes as unknown as Parameters<ExcelJS.Workbook["xlsx"]["load"]>[0]));
    const rows = await readCourseImport(upload(bytes));
    assert.deepEqual(rows, [{ line: 2, code: "ZERO 101", title: "Literal x:course <x:c> & text", creditUnits: 0, department: "CS", programme: "CSC", description: 'Description with "quotes", & and\nnewlines' }]);
  }
});

it("handles absolute annotation relationships even without namespace prefixes", async () => {
  const { book } = catalogue();
  const [row] = await readCourseImport(upload(await exportedWorkbook(book, { prefix: "" })));
  assert.equal(row.code, "ZERO 101"); assert.equal(row.creditUnits, 0);
});

it("uses the compatibility reader for curriculum workbooks too", async () => {
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Allocations");
  sheet.addRow(IMPORT_HEADERS); sheet.addRow(["ZERO 101", "Zero-credit course", 0, "CS", "CSC", 100, "Autumn", "CORE"]);
  const [row] = await readCurriculumImport(upload(await exportedWorkbook(book)));
  assert.equal(row.code, "ZERO 101"); assert.equal(row.creditUnits, 0); assert.equal(row.programme, "CSC");
});

it("keeps formula, hyperlink, date and multiple-worksheet restrictions after compatibility handling", async () => {
  for (const value of [{ formula: "1+1", result: 2 }, { text: "Link", hyperlink: "https://example.com" }, new Date("2026-01-01")]) {
    const { book, sheet } = catalogue(); sheet.getCell("B2").value = value;
    await assert.rejects(readCourseImport(upload(await exportedWorkbook(book))), /without formulas, dates or links/);
  }
  const { book } = catalogue(); book.addWorksheet("Second").addRow(["Another sheet"]);
  await assert.rejects(readCourseImport(upload(await exportedWorkbook(book))), /one populated worksheet/);
});

it("preserves namespace scopes for extension elements instead of blindly removing prefixes", async () => {
  const zip = new JSZip();
  zip.file("xl/workbook.xml", `<s:workbook xmlns:s="${mainNamespace}"><s:extLst><s:ext uri="test"><s:foreign xmlns:s="urn:extension"><s:value>Literal &lt;s:workbook&gt;</s:value></s:foreign></s:ext></s:extLst></s:workbook>`);
  const normalized = await normalizeSpreadsheetNamespaces(await zip.generateAsync({ type: "nodebuffer" }));
  assert.ok(normalized);
  const xml = await (await JSZip.loadAsync(normalized)).file("xl/workbook.xml")!.async("string");
  assert.match(xml, /<workbook/); assert.match(xml, /<s:foreign xmlns:s="urn:extension">/); assert.match(xml, /Literal &lt;s:workbook&gt;/);
});

it("rejects document types in the compatibility parser", async () => {
  const zip = new JSZip();
  zip.file("xl/workbook.xml", `<!DOCTYPE workbook><s:workbook xmlns:s="${mainNamespace}"></s:workbook>`);
  await assert.rejects(normalizeSpreadsheetNamespaces(await zip.generateAsync({ type: "nodebuffer" })), /document types/);
});
