// Reading the staff list CSV. One row per lecturer. This file only reads and checks the text;
// staff-import.service.ts compares it with the database and saves.
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { readTable, type CsvError } from "./csv";
import { emailProblem, nameProblems, sentence } from "./student-csv";

export const STAFF_CSV_HEADERS = ["first name", "last name", "other names", "school email", "staff id", "department"] as const;

/** The column names and two example rows, using the school's own staff domain, and one of its department codes when it has any. */
export const staffCsvTemplate = (departmentCode = "MTH", domain = "university.edu") =>
  `${STAFF_CSV_HEADERS.join(",")}\nJane,Doe,Mary,jane.doe@${domain},STF0001,${departmentCode}\nJohn,Smith,,john.smith@${domain},STF0002,${departmentCode}\n`;

export interface StaffRow { line: number; firstName: string; lastName: string; otherNames: string | null; email: string; staffId: string; department: string }

/** Checks one lecturer on their own, from the text in the file or the edit form. With no `domain` the email isn't checked. */
export function checkStaff(cells: Record<"firstName" | "lastName" | "otherNames" | "email" | "staffId" | "department", string>, domain: string | null) {
  const { firstName, lastName, otherNames, department } = cells;
  const problems = nameProblems(firstName, lastName, otherNames);
  const wrong = domain === null ? null : emailProblem(cells.email, domain);
  if (wrong) problems.push(wrong);
  const staffId = cleanNumber(cells.staffId);
  if (!cells.staffId) problems.push("the staff id is missing");
  else if (!staffId) problems.push(`staff id "${cells.staffId}" can only have letters, digits, / . _ and -, up to 30`);
  if (!department) problems.push("the department is missing");
  return { problems, row: { firstName, lastName, otherNames: otherNames || null, email: cells.email.toLowerCase(), staffId: staffId ?? "", department } };
}

/** Checks every row on its own, that emails are on the school's staff `domain` unless they are in `keep`, and that no email or staff ID is used twice. */
export function readStaffCsv(text: string, domain: string, keep: ReadonlySet<string> = new Set()): { rows: StaffRow[]; errors: CsvError[] } {
  const { body, errors } = readTable(text, STAFF_CSV_HEADERS, "staff member");
  const rows: StaffRow[] = [];
  const seen = { email: new Map<string, number>(), staffId: new Map<string, number>() };
  for (const { cells, line } of body) {
    const [firstName, lastName, otherNames, email, staffId, department] = cells;
    const { row, problems } = checkStaff({ firstName, lastName, otherNames, email, staffId, department }, keep.has(email.toLowerCase()) ? null : domain);
    for (const [value, what, used] of [[row.email, "school email", seen.email], [row.staffId, "staff id", seen.staffId]] as const) {
      if (!value) continue;
      const first = used.get(value);
      if (first) problems.push(`${what} ${value} is already on row ${first}`); else used.set(value, line);
    }
    if (problems.length) { errors.push({ line, message: sentence(problems) }); continue; }
    rows.push({ line, ...row });
  }
  return { rows, errors };
}
