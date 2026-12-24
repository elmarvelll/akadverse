// Reading the structure CSV (roles plan, phase 4). One row per programme:
//   college code, college, department code, department, programme code, programme
// This file only reads and checks the text; structure-import.service.ts compares it with the database and saves.

export const CSV_HEADERS = ["college code", "college", "department code", "department", "programme code", "programme"] as const;
export const CSV_MAX_BYTES = 1024 * 1024;
export const CSV_MAX_ROWS = 2000;
export const CSV_TEMPLATE = `${CSV_HEADERS.join(",")}\nCST,College of Science and Technology,CIS,Computer and Information Sciences,CSC,Computer Science\nCST,College of Science and Technology,CIS,Computer and Information Sciences,MIS,Management Information Systems\n`;

export interface CsvRow { line: number; collegeCode: string; college: string; departmentCode: string; department: string; programmeCode: string; programme: string }
export interface CsvError { line: number; message: string }

/** RFC 4180: commas, quoted fields with "" for a quote, CRLF or LF line ends. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === "") quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += char;
  }
  if (quoted) throw new Error("A quoted field isn't closed. Check for a missing \" in the file.");
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const CODE = /^[A-Z0-9][A-Z0-9-]{1,19}$/;
const clean = (value: string | undefined) => (value ?? "").trim().replace(/\s+/g, " ");

/** Checks the file's shape and every row on its own and against the other rows. Line numbers count the header as 1. */
export function readStructureCsv(text: string): { rows: CsvRow[]; errors: CsvError[] } {
  const errors: CsvError[] = [];
  if (Buffer.byteLength(text, "utf8") > CSV_MAX_BYTES) return { rows: [], errors: [{ line: 0, message: "The file is larger than 1 MB. Split it into smaller files." }] };
  let table: string[][];
  try { table = parseCsv(text); } catch (error) { return { rows: [], errors: [{ line: 0, message: (error as Error).message }] }; }
  const nonEmpty = table.map((cells, index) => ({ cells, line: index + 1 })).filter(({ cells }) => cells.some((cell) => cell.trim() !== ""));
  if (!nonEmpty.length) return { rows: [], errors: [{ line: 0, message: "The file is empty. Download the template and fill it in." }] };
  const header = nonEmpty[0].cells.map((cell) => clean(cell).toLowerCase());
  if (header.length !== CSV_HEADERS.length || CSV_HEADERS.some((name, i) => header[i] !== name)) {
    return { rows: [], errors: [{ line: nonEmpty[0].line, message: `The first row must be the column names: ${CSV_HEADERS.join(", ")}. Download the template to start from.` }] };
  }
  const body = nonEmpty.slice(1);
  if (!body.length) return { rows: [], errors: [{ line: 0, message: "The file has column names but no rows. Add one row per programme." }] };
  if (body.length > CSV_MAX_ROWS) return { rows: [], errors: [{ line: 0, message: `The file has ${body.length} rows; the most is ${CSV_MAX_ROWS}. Split it into smaller files.` }] };

  const rows: CsvRow[] = [];
  for (const { cells, line } of body) {
    if (cells.length !== CSV_HEADERS.length) { errors.push({ line, message: `Expected ${CSV_HEADERS.length} columns, found ${cells.length}. Check for a missing or extra comma.` }); continue; }
    const [collegeCode, college, departmentCode, department, programmeCode, programme] = cells.map(clean);
    const row = { line, collegeCode: collegeCode.toUpperCase(), college, departmentCode: departmentCode.toUpperCase(), department, programmeCode: programmeCode.toUpperCase(), programme };
    const problems: string[] = [];
    for (const [value, what] of [[row.collegeCode, "college code"], [row.departmentCode, "department code"], [row.programmeCode, "programme code"]] as const) {
      if (!CODE.test(value)) problems.push(`${what} "${value}" must be 2 to 20 letters, digits or dashes`);
    }
    for (const [value, what] of [[college, "college"], [department, "department"], [programme, "programme"]] as const) {
      if (value.length < 2 || value.length > 120) problems.push(`${what} name must be 2 to 120 characters`);
    }
    if (problems.length) { errors.push({ line, message: `${problems.join("; ")}.` }); continue; }
    rows.push(row);
  }

  // The same code must mean the same thing on every row.
  const colleges = new Map<string, CsvRow>();
  const departments = new Map<string, CsvRow>();
  const programmes = new Map<string, CsvRow>();
  for (const row of rows) {
    const college = colleges.get(row.collegeCode);
    if (college && college.college !== row.college) errors.push({ line: row.line, message: `College code ${row.collegeCode} is "${college.college}" on line ${college.line} but "${row.college}" here.` });
    else colleges.set(row.collegeCode, college ?? row);
    const department = departments.get(row.departmentCode);
    if (department && (department.department !== row.department || department.collegeCode !== row.collegeCode)) {
      errors.push({ line: row.line, message: `Department code ${row.departmentCode} is "${department.department}" in ${department.collegeCode} on line ${department.line}, but different here.` });
    } else departments.set(row.departmentCode, department ?? row);
    const programme = programmes.get(row.programmeCode);
    if (programme) errors.push({ line: row.line, message: `Programme code ${row.programmeCode} is already on line ${programme.line}. Each programme goes on one row.` });
    else programmes.set(row.programmeCode, row);
  }
  return { rows, errors: errors.sort((a, b) => a.line - b.line) };
}
