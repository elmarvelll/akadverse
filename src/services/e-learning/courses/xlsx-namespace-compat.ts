import JSZip from "jszip";
import { SaxesParser } from "saxes";
import { badRequest } from "@/lib/service-error";

const spreadsheetNamespace = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const relationshipNamespace = "http://schemas.openxmlformats.org/package/2006/relationships";
const noteRelationships = new Set([
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/vmlDrawing",
]);
const maxPartBytes = 8 * 1024 * 1024;
const maxWorkbookBytes = 16 * 1024 * 1024;
const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttribute = (text: string) => escapeText(text).replace(/"/g, "&quot;").replace(/\r/g, "&#13;").replace(/\n/g, "&#10;").replace(/\t/g, "&#9;");

// ExcelJS matches literal element names, so valid <x:workbook> and <x:c> tags are
// missed. Rewrite only names resolved to the spreadsheet namespace. A namespace-
// aware parser keeps aliases/scopes and cell text, attributes and formulas intact.
function normalizeXml(xml: string, worksheetRelationships: boolean): string | null {
  const parser = new SaxesParser({ xmlns: true });
  const stack: { name: string; defaultNamespace: string; omit: boolean }[] = [];
  let result = "", changed = false, size = 0;
  function append(text: string) {
    size += Buffer.byteLength(text);
    if (size > maxPartBytes) throw badRequest("The normalized Excel worksheet exceeds the supported size. Split the workbook into smaller files.");
    result += text;
  }
  parser.on("doctype", () => { throw badRequest("Excel files with XML document types cannot be imported."); });
  parser.on("error", error => { throw error; });
  parser.on("opentag", tag => {
    const name = tag.uri === spreadsheetNamespace ? tag.local : tag.name;
    if (name !== tag.name) changed = true;
    let attributes = Object.values(tag.attributes).map(attribute => ({ name: attribute.name, value: attribute.value }));
    // Course imports consume cell values, not annotation layout. ExcelJS assumes
    // particular note/VML filenames and relative paths; valid exports use others.
    // Omit only those relationships in this temporary parsing copy.
    const omit = stack.at(-1)?.omit === true || (worksheetRelationships && tag.uri === relationshipNamespace && tag.local === "Relationship" && noteRelationships.has(attributes.find(attribute => attribute.name === "Type")?.value ?? ""));
    if (omit) changed = true;
    let defaultNamespace = attributes.find(attribute => attribute.name === "xmlns")?.value ?? stack.at(-1)?.defaultNamespace ?? "";
    if (!name.includes(":")) {
      // Retain the original namespace of unprefixed extension elements too.
      if (defaultNamespace !== tag.uri) {
        attributes = attributes.filter(attribute => attribute.name !== "xmlns");
        attributes.push({ name: "xmlns", value: tag.uri });
        defaultNamespace = tag.uri;
      }
    }
    if (!omit) append(`<${name}${attributes.map(attribute => ` ${attribute.name}="${escapeAttribute(attribute.value)}"`).join("")}>`);
    stack.push({ name, defaultNamespace, omit });
  });
  parser.on("closetag", () => { const tag = stack.pop()!; if (!tag.omit) append(`</${tag.name}>`); });
  parser.on("text", text => { if (!stack.at(-1)?.omit) append(escapeText(text)); });
  parser.on("cdata", text => { if (!stack.at(-1)?.omit) append(escapeText(text)); });
  parser.write(xml).close();
  return changed ? result : null;
}

// Only call after the archive's actual decompression/entry-count guards pass.
// This is an in-memory compatibility retry; the uploaded file is never modified.
export async function normalizeSpreadsheetNamespaces(bytes: Buffer): Promise<Buffer | null> {
  const zip = await JSZip.loadAsync(bytes);
  let changed = false, total = 0;
  for (const entry of Object.values(zip.files)) {
    if (entry.dir) continue;
    const original = await entry.async("nodebuffer");
    const worksheetRelationships = /^\/?xl\/worksheets\/_rels\/[^/]+\.rels$/i.test(entry.name);
    const normalized = (/^\/?xl\/.*\.xml$/i.test(entry.name) || worksheetRelationships) ? normalizeXml(original.toString("utf8"), worksheetRelationships) : null;
    const output = normalized === null ? original : Buffer.from(normalized);
    total += output.length;
    if (output.length > maxPartBytes || total > maxWorkbookBytes) throw badRequest("The normalized workbook exceeds the supported size. Split it into smaller files.");
    if (normalized !== null) { zip.file(entry.name, output); changed = true; }
  }
  return changed ? zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }) : null;
}
