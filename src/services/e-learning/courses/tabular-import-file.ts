import ExcelJS from "exceljs";
import { inflateRawSync } from "node:zlib";
import { badRequest, ServiceError } from "@/lib/service-error";
import { parseCsv } from "@/services/institutions/school-admin/csv";
import { normalizeSpreadsheetNamespaces } from "./xlsx-namespace-compat";

export const IMPORT_MAX_BYTES = 512 * 1024;
export const IMPORT_MAX_ROWS = 2000;
export type ImportFile = { name: string; size: number; arrayBuffer(): Promise<ArrayBuffer> };
export type TableRow = { line: number; cells: string[] };

// Bound actual decompression before passing an untrusted XLSX archive to ExcelJS.
export function checkWorkbookArchive(data: Buffer) {
  let end = -1;
  for (let p = data.length - 22; p >= Math.max(0, data.length - 65557); p--) if (data.readUInt32LE(p) === 0x06054b50) { end = p; break; }
  if (end < 0) throw badRequest("The Excel file is invalid. Save it as .xlsx and try again.");
  const count = data.readUInt16LE(end + 10);
  let p = data.readUInt32LE(end + 16), total = 0;
  if (count > 300 || count === 0 || p >= end) throw badRequest("This workbook is too complex. Use a single worksheet with the template columns.");
  for (let n = 0; n < count; n++) {
    if (p + 46 > end || data.readUInt32LE(p) !== 0x02014b50) throw badRequest("The Excel archive is invalid.");
    const method = data.readUInt16LE(p + 10), compressed = data.readUInt32LE(p + 20), offset = data.readUInt32LE(p + 42);
    if (offset + 30 > data.length || data.readUInt32LE(offset) !== 0x04034b50 || ![0, 8].includes(method) || (data.readUInt16LE(p + 8) & 1)) throw badRequest("Encrypted or unsupported Excel files cannot be imported.");
    const start = offset + 30 + data.readUInt16LE(offset + 26) + data.readUInt16LE(offset + 28);
    if (start + compressed > data.length) throw badRequest("The Excel archive is truncated.");
    const content = data.subarray(start, start + compressed);
    try { total += method === 8 ? inflateRawSync(content, { maxOutputLength: 8 * 1024 * 1024 }).length : content.length; }
    catch { throw badRequest("The Excel file expands beyond the supported size or is damaged."); }
    if (total > 16 * 1024 * 1024) throw badRequest("The workbook expands beyond 16 MB. Split it into smaller files.");
    p += 46 + data.readUInt16LE(p + 28) + data.readUInt16LE(p + 30) + data.readUInt16LE(p + 32);
  }
}

export async function readImportTable(file: ImportFile, headers: readonly string[], { recordName, maxCellLength = 500, collapseWhitespace = true, headerAliases = {} }: { recordName: string; maxCellLength?: number; collapseWhitespace?: boolean; headerAliases?: Readonly<Record<string, readonly string[]>> }): Promise<TableRow[]> {
  if (file.size <= 0 || file.size > IMPORT_MAX_BYTES) throw badRequest("Choose a nonempty CSV or .xlsx file no larger than 512 KB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > IMPORT_MAX_BYTES) throw badRequest("The file is larger than 512 KB.");
  let table: string[][];
  if (/\.csv$/i.test(file.name)) {
    try { table = parseCsv(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
    catch { throw badRequest("The CSV is malformed or is not UTF-8. Check quoted fields and save as UTF-8 CSV."); }
  } else if (/\.xlsx$/i.test(file.name)) {
    checkWorkbookArchive(bytes);
    let book = new ExcelJS.Workbook();
    try { await book.xlsx.load(bytes as unknown as Parameters<typeof book.xlsx.load>[0]); }
    catch {
      try {
        const normalized = await normalizeSpreadsheetNamespaces(bytes);
        if (!normalized) throw new Error("No compatible namespace rewrite available.");
        checkWorkbookArchive(normalized);
        book = new ExcelJS.Workbook();
        await book.xlsx.load(normalized as unknown as Parameters<typeof book.xlsx.load>[0]);
      } catch (error) {
        if (error instanceof ServiceError) throw error;
        throw badRequest("The Excel workbook could not be read. Save a fresh .xlsx using the template columns.");
      }
    }
    const sheets = book.worksheets.filter(s => s.actualRowCount > 0);
    if (sheets.length !== 1) throw badRequest("Use exactly one populated worksheet per import.");
    const sheet = sheets[0];
    if (sheet.rowCount > IMPORT_MAX_ROWS + 1 || sheet.columnCount > headers.length) throw badRequest(`Use at most 2,000 rows and the ${headers.length} template columns.`);
    table = [];
    sheet.eachRow({ includeEmpty: true }, row => {
      const cells: string[] = [];
      for (let col = 1; col <= headers.length; col++) {
        const value = row.getCell(col).value;
        if (value !== null && typeof value === "object") throw badRequest(`Row ${row.number}: use plain text or numbers, without formulas, dates or links.`);
        cells.push(value == null ? "" : String(value));
      }
      table.push(cells);
    });
  } else throw badRequest("Choose a .csv or .xlsx file. Legacy .xls files must be saved as .xlsx first.");
  const filled = table.map((cells, i) => ({ cells: cells.map(s => collapseWhitespace ? s.trim().replace(/\s+/g, " ") : s.trim()), line: i + 1 })).filter(r => r.cells.some(Boolean));
  const header = filled.shift();
  if (!header || header.cells.length !== headers.length || headers.some((h, i) => ![h, ...(headerAliases[h] ?? [])].includes(header.cells[i].replace(/^\uFEFF/, "").toLowerCase()))) throw badRequest(`Use the template columns in this order: ${headers.join(", ")}.`);
  if (!filled.length || filled.length > IMPORT_MAX_ROWS) throw badRequest(`Provide between 1 and 2,000 ${recordName} rows.`);
  for (const { cells, line } of filled) {
    if (cells.length !== headers.length || cells.some(s => s.length > maxCellLength)) throw badRequest(`Row ${line}: provide ${headers.length} columns, each at most ${maxCellLength} characters.`);
  }
  return filled;
}
