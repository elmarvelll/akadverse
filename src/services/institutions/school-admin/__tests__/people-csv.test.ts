import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { readStudentCsv, STUDENT_CSV_HEADERS, studentCsvTemplate } from "@/services/institutions/school-admin/student-csv";
import { readStaffCsv, STAFF_CSV_HEADERS, staffCsvTemplate } from "@/services/institutions/school-admin/staff-csv";
import { levelInYear, shiftFor } from "@/services/e-learning/student-management/student-records";
import { namesMatch } from "@/services/e-learning/shared/list-matching";

const students = (...rows: string[]) => readStudentCsv([STUDENT_CSV_HEADERS.join(","), ...rows].join("\n"), 2026);
const staff = (...rows: string[]) => readStaffCsv([STAFF_CSV_HEADERS.join(","), ...rows].join("\n"));

it("both templates read back with no errors", () => {
  assert.deepEqual([readStudentCsv(studentCsvTemplate()).errors, readStudentCsv(studentCsvTemplate()).rows.length], [[], 2]);
  assert.deepEqual([readStaffCsv(staffCsvTemplate()).errors, readStaffCsv(staffCsvTemplate()).rows.length], [[], 2]);
});

it("reads a student row, tidying numbers and leaving empty cells empty", () => {
  assert.deepEqual(students("Ada,Obi,,2024,csc,reg 01,mat/01,").rows, [{ line: 2, firstName: "Ada", lastName: "Obi", otherNames: null, admissionYear: 2024, programme: "csc", regNumber: "REG01", matricNumber: "MAT/01", level: null }]);
});

it("names everything wrong with a row, and numbers used twice", () => {
  const { rows, errors } = students(",Obi,,24,CSC,,,150", "Ada,Obi,,2024,CSC,R1,,", "Bola,Ade,,2024,CSC,r1,,", "Ada,Obi,,2024,CSC,R2,");
  assert.equal(rows.length, 1);
  assert.deepEqual(errors.map((error) => error.line).sort(), [2, 4, 5]);
  const first = errors.find((error) => error.line === 2)!.message;
  for (const part of [/The first name is missing/, /year of admission "24"/, /reg no or a matric no is needed/, /level "150"/]) assert.match(first, part);
  assert.match(errors.find((error) => error.line === 4)!.message, /R1 is already on row 3/);
  assert.match(errors.find((error) => error.line === 5)!.message, /Expected 8 columns, found 7/);
});

it("a staff row needs a staff ID used once and a department", () => {
  const { rows, errors } = staff("Ada,Obi,,s 1,CIS", "Bola,Ade,,S1,CIS", "Chi,Eze,,,", "Dan,Udo,,S!2,CIS");
  assert.deepEqual(rows, [{ line: 2, firstName: "Ada", lastName: "Obi", otherNames: null, staffId: "S1", department: "CIS" }]);
  assert.match(errors[0].message, /already on row 2/);
  assert.match(errors[1].message, /The staff id is missing; the department is missing/);
  assert.match(errors[2].message, /can only have letters/);
});

it("the level follows the year of admission, stops at the last one, and keeps a shift", () => {
  assert.equal(levelInYear({ admissionYear: 2026 }, 4, 2026), 100);
  assert.equal(levelInYear({ admissionYear: 2024 }, 4, 2026), 300);
  assert.equal(levelInYear({ admissionYear: 2015 }, 4, 2026), 400);
  assert.equal(levelInYear({ admissionYear: 2027 }, 4, 2026), 100);
  const directEntry = { admissionYear: 2026, levelShift: shiftFor(200, 2026, 2026) };
  assert.deepEqual([levelInYear(directEntry, 4, 2026), levelInYear(directEntry, 4, 2027)], [200, 300]);
});

it("names match in either order, without accents or capitals, but never on one name alone", () => {
  const record = { firstName: "Zoë", lastName: "Ade-Obi", otherNames: "Mary" };
  assert.ok(namesMatch({ firstName: "zoe", lastName: "ADE OBI" }, record));
  assert.ok(namesMatch({ firstName: "Ade-Obi", lastName: "Zoe" }, record));
  assert.ok(namesMatch({ firstName: "Mary", lastName: "Ade" }, record));
  assert.ok(!namesMatch({ firstName: "Zoe", lastName: "Mary" }, record));
  assert.ok(!namesMatch({ firstName: "Ade", lastName: "Ade" }, record));
  assert.ok(!namesMatch({ firstName: "Zoe", lastName: "Eze" }, record));
});
