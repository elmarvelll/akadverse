import { it } from "node:test";
import assert from "node:assert/strict";
import { CSV_HEADERS, CSV_MAX_ROWS, CSV_TEMPLATE, parseCsv, readStructureCsv } from "@/services/institutions/school-admin/csv";

const header = CSV_HEADERS.join(",");
const csv = (...rows: string[]) => [header, ...rows].join("\n");

it("parses quoted fields, escaped quotes, CRLF line ends and a byte-order mark", () => {
  assert.deepEqual(parseCsv('\uFEFFa,"b, c","say ""hi"""\r\nd,e,f'), [["a", "b, c", 'say "hi"'], ["d", "e", "f"]]);
  assert.throws(() => parseCsv('a,"open'), /quoted field isn't closed/);
});

it("the template reads back with no errors", () => {
  const { rows, errors } = readStructureCsv(CSV_TEMPLATE);
  assert.deepEqual(errors, []);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].programmeCode, "STA");
});

it("needs the six column names first", () => {
  const { errors } = readStructureCsv("code,name\nA,B");
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /first row must be the column names/);
  assert.match(readStructureCsv("").errors[0].message, /empty/);
  assert.match(readStructureCsv(header).errors[0].message, /no rows/);
});

it("reports every bad row with its row number, counting the header as row 1", () => {
  const { rows, errors } = readStructureCsv(csv(
    "CST,College of Science,CIS,Computer Science Dept,CSC,Computer Science",
    "C S T,College of Science,CIS,Computer Science Dept,MIS,Information Systems",
    "CST,College of Science,CIS,Computer Science Dept",
    "CST,College of Science,CIS,Computer Science Dept,X,Y",
  ));
  assert.equal(rows.length, 1);
  assert.deepEqual(errors.map((error) => error.line), [3, 4, 5]);
  assert.match(errors[0].message, /college code "C S T"/);
  assert.match(errors[1].message, /Expected 6 columns, found 4/);
  assert.match(errors[2].message, /programme code "X"/);
});

it("codes are saved in capitals and must mean the same thing on every row", () => {
  const { rows, errors } = readStructureCsv(csv(
    "cst,College of Science,cis,Computer Science Dept,csc,Computer Science",
    "CST,College of Sciences,CIS,Computer Science Dept,MIS,Information Systems",
    "CST,College of Science,CIS,Another Name,SEN,Software Engineering",
    "CST,College of Science,CIS,Computer Science Dept,CSC,Computer Science Again",
  ));
  assert.equal(rows[0].collegeCode, "CST");
  assert.deepEqual(errors.map((error) => error.line), [3, 4, 5]);
  assert.match(errors[0].message, /College code CST is "College of Science" on line 2/);
  assert.match(errors[1].message, /Department code CIS/);
  assert.match(errors[2].message, /Programme code CSC is already on line 2/);
});

it("skips blank lines and refuses files that are too long or too large", () => {
  assert.equal(readStructureCsv(`${CSV_TEMPLATE}\n\n,,,,,\n`).errors.length, 0);
  const many = Array.from({ length: CSV_MAX_ROWS + 1 }, (_, i) => `CST,College of Science,CIS,Computer Science Dept,P${i},Programme ${i}`);
  assert.match(readStructureCsv(csv(...many)).errors[0].message, /the most is 2000/);
  assert.match(readStructureCsv("x".repeat(1024 * 1024 + 1)).errors[0].message, /larger than 1 MB/);
});
