import ExcelJS from "exceljs";
import JSZip from "jszip";
import { createHash } from "node:crypto";
import { checkWorkbookArchive, type ImportFile } from "../../courses/tabular-import-file";
import { normalizeSpreadsheetNamespaces } from "../../courses/xlsx-namespace-compat";
import { badRequest } from "@/lib/service-error";

export const normalizeText = (value: string) => value.trim().replace(/\s+/g, " ");
export function cellValue(cell: ExcelJS.Cell): string | number | Date {
  const value = cell.value;
  if (value === null || value === undefined) return "";
  if (value instanceof Date) { if (!Number.isFinite(value.getTime())) throw badRequest(`${cell.worksheet.name}!${cell.address}: invalid Excel date.`); return value; }
  if (typeof value === "number") { if (!Number.isFinite(value)) throw badRequest(`${cell.address}: invalid number.`); return value; }
  const text = typeof value === "string" ? value : typeof value === "object" && "richText" in value ? value.richText.map(part => part.text).join("") : null;
  if (text === null || /^[=+@]/.test(text.trim()) || /[\u0000-\u0008]/.test(text) || text.length > 2000) throw badRequest(`${cell.worksheet.name}!${cell.address}: use safe text, numbers or dates; formulas, links and external references are not supported.`);
  return text;
}
export function cellText(cell: ExcelJS.Cell) { const value = cellValue(cell); return normalizeText(value instanceof Date ? value.toISOString().slice(0, 10) : String(value)); }
export async function readAcademicWorkbook(file: ImportFile) {
  if (!/\.xlsx$/i.test(file.name) || file.size <= 0 || file.size > 2 * 1024 * 1024) throw badRequest("Choose a nonempty .xlsx workbook no larger than 2 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length !== file.size || bytes.length > 2 * 1024 * 1024) throw badRequest("The workbook size is invalid.");
  checkWorkbookArchive(bytes);
  const zip = await JSZip.loadAsync(bytes);
  for (const entry of Object.values(zip.files)) {
    if (/vbaProject|externalLinks|embeddings/i.test(entry.name)) throw badRequest("Macros, embedded files and external workbook links are not supported.");
    if (/\.(xml|rels)$/i.test(entry.name)) {
      const xml = await entry.async("string");
      if (/<!DOCTYPE|<!ENTITY|TargetMode\s*=\s*["']External|macroEnabled/i.test(xml)) throw badRequest("External relationships, macros and XML document types are not supported.");
    }
  }
  let book = new ExcelJS.Workbook();
  try { await book.xlsx.load(bytes as unknown as Parameters<typeof book.xlsx.load>[0]); }
  catch {
    const normalized = await normalizeSpreadsheetNamespaces(bytes);
    if (!normalized) throw badRequest("The Excel workbook could not be read. Save a fresh .xlsx using the template.");
    checkWorkbookArchive(normalized);
    book = new ExcelJS.Workbook();
    try { await book.xlsx.load(normalized as unknown as Parameters<typeof book.xlsx.load>[0]); } catch { throw badRequest("The Excel workbook could not be read."); }
  }
  if (!book.worksheets.length || book.worksheets.length > 10) throw badRequest("Use at most ten worksheets.");
  let cells = 0;
  for (const sheet of book.worksheets) {
    if (sheet.rowCount > 5000 || sheet.columnCount > 100) throw badRequest(`${sheet.name}: use at most 5,000 rows and 100 columns.`);
    cells += sheet.rowCount * sheet.columnCount;
    if (cells > 100000) throw badRequest("The workbook exceeds 100,000 cells.");
    sheet.eachRow(row => row.eachCell(cell => { cellValue(cell); }));
  }
  const metadata: Record<string, string> = {};
  const metadataSheet = book.worksheets.find(sheet => sheet.name.trim().toLowerCase() === "metadata");
  metadataSheet?.eachRow((row, index) => {
    if (index === 1 && cellText(row.getCell(1)).toLowerCase() === "field") return;
    const key = cellText(row.getCell(1)).toLowerCase();
    if (!key) return;
    if (metadata[key] !== undefined) throw badRequest(`Metadata!A${index}: duplicate field ${key}.`);
    metadata[key] = cellText(row.getCell(2));
  });
  return { book, metadata, fileHash: createHash("sha256").update(bytes).digest("hex") };
}

export interface ImportIssue { severity: "ERROR" | "WARNING"; source: string; raw: string; message: string }
export function issue(issues: ImportIssue[], source: string, raw: string, message: string, severity: ImportIssue["severity"] = "ERROR") { issues.push({ severity, source, raw, message }); }
export function validateMetadata(metadata: Record<string, string>, target: { sessionName: string; startYear: number | null; endYear: number | null; semesterName: string; timeZone: string }, confirmed: boolean) {
  const normalize = (value: string) => value.toLowerCase().replace(/\bsession\b/g, "").replace(/[\s/–—-]/g, "");
  const sessionNames = [target.sessionName, `${target.startYear}/${target.endYear}`].map(normalize);
  if (metadata.session && !sessionNames.includes(normalize(metadata.session))) throw badRequest(`Workbook session ${metadata.session} does not match ${target.sessionName}.`);
  if (metadata.semester && normalize(metadata.semester) !== normalize(target.semesterName)) throw badRequest(`Workbook semester ${metadata.semester} does not match active ${target.semesterName}.`);
  const zone = metadata["time zone"] ?? metadata.timezone;
  if (zone && zone !== target.timeZone) throw badRequest(`Workbook time zone ${zone} does not match institution time zone ${target.timeZone}.`);
  if ((!metadata.session || !metadata.semester) && !confirmed) throw badRequest("Workbook metadata is incomplete. Explicitly confirm the displayed destination session and semester.");
}
