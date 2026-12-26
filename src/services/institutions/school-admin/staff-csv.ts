// Reading the staff list CSV. One row per lecturer. This file only reads and checks the text;
// staff-import.service.ts compares it with the database and saves.
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { readTable, type CsvError } from "./csv";
import { nameProblems, sentence } from "./student-csv";

export const STAFF_CSV_HEADERS = ["first name", "last name", "other names", "staff id", "department"] as const;

/** The column names and two example rows, using one of the school's own department codes when it has any. */
export const staffCsvTemplate = (departmentCode = "MTH") => `${STAFF_CSV_HEADERS.join(",")}\nJane,Doe,Mary,STF0001,${departmentCode}\nJohn,Smith,,STF0002,${departmentCode}\n`;

export interface StaffRow { line: number; firstName: string; lastName: string; otherNames: string | null; staffId: string; department: string }

/** Checks every row on its own, and that no staff ID is used twice. */
export function readStaffCsv(text: string): { rows: StaffRow[]; errors: CsvError[] } {
  const { body, errors } = readTable(text, STAFF_CSV_HEADERS, "staff member");
  const rows: StaffRow[] = [];
  const seen = new Map<string, number>();
  for (const { cells, line } of body) {
    const [firstName, lastName, otherNames, id, department] = cells;
    const problems = nameProblems(firstName, lastName, otherNames);
    const staffId = cleanNumber(id);
    if (!id) problems.push("the staff id is missing");
    else if (!staffId) problems.push(`staff id "${id}" can only have letters, digits, / . _ and -, up to 30`);
    else if (seen.has(staffId)) problems.push(`staff id ${staffId} is already on row ${seen.get(staffId)}`);
    else seen.set(staffId, line);
    if (!department) problems.push("the department is missing");
    if (problems.length || !staffId) { errors.push({ line, message: sentence(problems) }); continue; }
    rows.push({ line, firstName, lastName, otherNames: otherNames || null, staffId, department });
  }
  return { rows, errors };
}
