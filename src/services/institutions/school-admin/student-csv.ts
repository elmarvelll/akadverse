// Reading the student list CSV. One row per student. This file only reads and checks the text;
// student-import.service.ts compares it with the database and saves.
import { cleanNumber } from "@/services/e-learning/shared/list-matching";
import { emailMatchesDomain } from "@/services/institutions/policy";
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
/** What is wrong with a new school email, which must be on the school's own `domain`, for both files. */
export function emailProblem(email: string, domain: string) {
  if (!email) return "the school email is missing";
  return emailMatchesDomain(email, domain) ? null : `school email "${email}" must be an address ending in @${domain}`;
}
export const sentence = (problems: string[]) => { const text = problems.join("; "); return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`; };

export const STUDENT_CSV_HEADERS = ["first name", "last name", "other names", "school email", "year of admission", "programme", "reg no", "matric no", "level"] as const;

/** The column names and two example rows, using the school's own student domain, and one of its programme codes when it has any. */
export function studentCsvTemplate(programmeCode = "STA", domain = "university.edu", year = new Date().getFullYear()) {
  return `${STUDENT_CSV_HEADERS.join(",")}\nJane,Doe,Mary,jane.doe@${domain},${year - 1},${programmeCode},REG0001,MAT0001,\nJohn,Smith,,john.smith@${domain},${year},${programmeCode},REG0002,,\n`;
}

export interface StudentRow {
  line: number; firstName: string; lastName: string; otherNames: string | null; email: string; admissionYear: number; programme: string;
  regNumber: string | null; matricNumber: string | null;
  /** Null when the file leaves it to be worked out from the year of admission. */
  level: number | null;
}

/**
 * Checks one student on their own, from the text in the file or the edit form. With no `domain` the email isn't checked.
 * `row` is only usable when there are no problems.
 */
export function checkStudent(cells: Record<"firstName" | "lastName" | "otherNames" | "email" | "year" | "programme" | "reg" | "matric" | "level", string>, domain: string | null, thisYear = new Date().getFullYear()) {
  const { firstName, lastName, otherNames, year, programme, reg, matric, level } = cells;
  const email = cells.email.toLowerCase();
  const problems = nameProblems(firstName, lastName, otherNames);
  if (domain !== null) {
    const wrong = emailProblem(cells.email, domain);
    if (wrong) problems.push(wrong);
  }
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
  return { problems, row: { firstName, lastName, otherNames: otherNames || null, email, admissionYear, programme, regNumber, matricNumber, level: level ? Number(level) : null } };
}

/** Checks every row on its own, that emails are on the school's student `domain` unless they are in `keep`, and that no email or number is used twice. */
export function readStudentCsv(text: string, domain: string, keep: ReadonlySet<string> = new Set(), thisYear = new Date().getFullYear()): { rows: StudentRow[]; errors: CsvError[] } {
  const { body, errors } = readTable(text, STUDENT_CSV_HEADERS, "student");
  const rows: StudentRow[] = [];
  const seen = { email: new Map<string, number>(), reg: new Map<string, number>(), matric: new Map<string, number>() };
  for (const { cells, line } of body) {
    const [firstName, lastName, otherNames, email, year, programme, reg, matric, level] = cells;
    const { row, problems } = checkStudent({ firstName, lastName, otherNames, email, year, programme, reg, matric, level }, keep.has(email.toLowerCase()) ? null : domain, thisYear);
    for (const [value, what, used] of [[row.email, "school email", seen.email], [row.regNumber, "reg no", seen.reg], [row.matricNumber, "matric no", seen.matric]] as const) {
      if (!value) continue;
      const first = used.get(value);
      if (first) problems.push(`${what} ${value} is already on row ${first}`); else used.set(value, line);
    }
    if (problems.length) { errors.push({ line, message: sentence(problems) }); continue; }
    rows.push({ line, ...row });
  }
  return { rows, errors };
}
