// Reading the structure CSV (roles plan, phase 4). One row per programme:
//   college code, college, department code, department, programme code, programme
// This file only reads and checks the text; structure-import.service.ts compares it with the database and saves.

export const CSV_HEADERS = ["college code", "college", "department code", "department", "programme code", "programme"] as const;
export const CSV_MAX_BYTES = 1024 * 1024;
export const CSV_MAX_ROWS = 2000;
export const CSV_TEMPLATE = `${CSV_HEADERS.join(",")}\nSCI,College of Science,MTH,Mathematics,STA,Statistics\nSCI,College of Science,MTH,Mathematics,IMT,Industrial Mathematics\n`;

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

/** The filled rows under the header of a file with these columns, cells trimmed; or why it can't be read. Line numbers count the header as 1. */
export function readTable(text: string, headers: readonly string[], rowIs: string): { body: { cells: string[]; line: number }[]; errors: CsvError[] } {
  const refuse = (message: string, line = 0) => ({ body: [], errors: [{ line, message }] });
  if (Buffer.byteLength(text, "utf8") > CSV_MAX_BYTES) return refuse("The file is larger than 1 MB. Split it into smaller files.");
  let table: string[][];
  try { table = parseCsv(text); } catch (error) { return refuse((error as Error).message); }
  const filled = table.map((cells, index) => ({ cells: cells.map(clean), line: index + 1 })).filter(({ cells }) => cells.some(Boolean));
  if (!filled.length) return refuse("The file is empty. Download the template and fill it in.");
  const [header, ...rows] = filled;
  if (header.cells.length !== headers.length || headers.some((name, i) => header.cells[i].toLowerCase() !== name)) {
    return refuse(`The first row must be the column names: ${headers.join(", ")}. Download the template to start from.`, header.line);
  }
  if (!rows.length) return refuse(`The file has column names but no rows. Add one row per ${rowIs}.`);
  if (rows.length > CSV_MAX_ROWS) return refuse(`The file has ${rows.length} rows; the most is ${CSV_MAX_ROWS}. Split it into smaller files.`);
  const errors = rows.filter(({ cells }) => cells.length !== headers.length)
    .map(({ cells, line }) => ({ line, message: `Expected ${headers.length} columns, found ${cells.length}. Check for a missing or extra comma.` }));
  return { body: rows.filter(({ cells }) => cells.length === headers.length), errors };
}

/** Checks every row on its own and against the other rows. */
export function readStructureCsv(text: string): { rows: CsvRow[]; errors: CsvError[] } {
  const { body, errors } = readTable(text, CSV_HEADERS, "programme");

  const rows: CsvRow[] = [];
  for (const { cells, line } of body) {
    const [collegeCode, college, departmentCode, department, programmeCode, programme] = cells;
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
