// Reading the student list CSV. One row per student. This file only reads and checks the text;
// student-import.service.ts compares it with the database and saves.
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { readTable, type CsvError } from "./csv";

/** What is wrong with the three name columns, for the student and staff files. */
export function nameProblems(firstName: string, lastName: string, otherNames: string) {
  const problems: string[] = [];
  for (const [value, what] of [[firstName, "first name"], [lastName, "last name"]]) {
    if (!value) problems.push(`the ${what} is missing`); else if (value.length > 60) problems.push(`the ${what} is longer than 60 characters`);
  }
  if (otherNames.length > 120) problems.push("other names are longer than 120 characters");
  return problems;
}
export const sentence = (problems: string[]) => { const text = problems.join("; "); return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`; };

export const STUDENT_CSV_HEADERS = ["first name", "last name", "other names", "year of admission", "programme", "reg no", "matric no", "level"] as const;

/** The column names and two example rows, using one of the school's own programme codes when it has any. */
export function studentCsvTemplate(programmeCode = "STA", year = new Date().getFullYear()) {
  return `${STUDENT_CSV_HEADERS.join(",")}\nJane,Doe,Mary,${year - 1},${programmeCode},REG0001,MAT0001,\nJohn,Smith,,${year},${programmeCode},REG0002,,\n`;
}

export interface StudentRow {
  line: number; firstName: string; lastName: string; otherNames: string | null; admissionYear: number; programme: string;
  regNumber: string | null; matricNumber: string | null;
  /** Null when the file leaves it to be worked out from the year of admission. */
  level: number | null;
}

/** Checks every row on its own, and that no number is used twice. */
export function readStudentCsv(text: string, thisYear = new Date().getFullYear()): { rows: StudentRow[]; errors: CsvError[] } {
  const { body, errors } = readTable(text, STUDENT_CSV_HEADERS, "student");
  const rows: StudentRow[] = [];
  const seen = { reg: new Map<string, number>(), matric: new Map<string, number>() };
  for (const { cells, line } of body) {
    const [firstName, lastName, otherNames, year, programme, reg, matric, level] = cells;
    const problems = nameProblems(firstName, lastName, otherNames);
    const admissionYear = Number(year);
    if (!/^\d{4}$/.test(year) || admissionYear < thisYear - 20 || admissionYear > thisYear + 1) problems.push(`year of admission "${year}" must be a year such as ${thisYear}`);
    if (!programme) problems.push("the programme is missing");
    const number = (value: string, what: string) => {
      if (!value) return null;
      const cleaned = cleanNumber(value);
      if (!cleaned) problems.push(`${what} "${value}" can only have letters, digits, / . _ and -, up to 30`);
      return cleaned;
    };
    const regNumber = number(reg, "reg no"), matricNumber = number(matric, "matric no");
    if (!reg && !matric) problems.push("a reg no or a matric no is needed");
    if (level && !/^[1-7]00$/.test(level)) problems.push(`level "${level}" must be 100, 200 and so on, or empty`);
    for (const [value, what, used] of [[regNumber, "reg no", seen.reg], [matricNumber, "matric no", seen.matric]] as const) {
      if (!value) continue;
      const first = used.get(value);
      if (first) problems.push(`${what} ${value} is already on row ${first}`); else used.set(value, line);
    }
    if (problems.length) { errors.push({ line, message: sentence(problems) }); continue; }
    rows.push({ line, firstName, lastName, otherNames: otherNames || null, admissionYear, programme, regNumber, matricNumber, level: level ? Number(level) : null });
  }
  return { rows, errors };
}
