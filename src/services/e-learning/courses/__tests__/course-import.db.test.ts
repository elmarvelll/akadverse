import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import ExcelJS from "exceljs";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { memberAccount } from "@tests/helpers/elearning-fixtures";
import { confirmCourseImport, previewCourseImport } from "../course-import.service";
import { COURSE_IMPORT_HEADERS } from "../course-import-template";
import { createCourse } from "../course-structure.service";
import { createCurriculumDraft } from "../curriculum-management.service";
import { confirmCurriculumImport } from "../curriculum-import.service";
import { IMPORT_TEMPLATE } from "../curriculum-import-template";

const tag = testTag();
async function school(label: string) {
  const institution = await createTestInstitution(tag, label, { elearningEnabled: true });
  await elearningDb.academicWorkspace.create({ data: { institutionId: institution.id, isReady: true, semesterNames: ["Autumn", "Spring"] } });
  const actor = { institutionId: institution.id, db: scopeAcademicDatabase(institution.id), role: "dapu" as const, userId: await memberAccount(institution.id, "dapu") };
  const college = await actor.db.college.create({ data: { code: "SCI", name: "Science" } });
  const department = await actor.db.department.create({ data: { code: "CS", name: "Computing", collegeId: college.id } });
  const programme = await actor.db.programme.create({ data: { code: "CSC", name: "Computer Science", departmentId: department.id } });
  return { actor, department, programme };
}
let a: Awaited<ReturnType<typeof school>>, b: typeof a;
before(async () => { a = await school("course-import-a"); b = await school("course-import-b"); });
after(async () => { await removeTestData(tag); await elearningDb.$disconnect(); });
const csv = (body: string) => new File([`${COURSE_IMPORT_HEADERS.join(",")}\n${body.split("\n").map(line => line ? line.split(",").toSpliced(4, 0, "").join(",") : "").join("\n")}`], "courses.csv");

it("previews new and existing courses without writes; confirmed imports create only catalogue records", async () => {
  const existing = (await createCourse(a.actor, { code: "EXIST 101", title: "Existing course", creditUnits: 3, departmentId: a.department.id, description: "Keep this description" })).course;
  const upload = csv("EXIST 101,Existing course,3,CS,\nNEW 101,New course,2,CS,New description\nSHARED 101,Shared course,1,,\n");
  const before = await a.actor.db.course.count();
  const preview = await previewCourseImport(a.actor, upload);
  assert.deepEqual(preview.errors, []); assert.equal(preview.newCourses, 2); assert.equal(preview.existingCourses, 1);
  assert.equal(await a.actor.db.course.count(), before);
  await assert.rejects(confirmCourseImport(a.actor, upload, false), /explicitly confirm/);
  assert.deepEqual(await confirmCourseImport(a.actor, upload, true), { created: 2, existing: 1 });
  assert.equal(await a.actor.db.course.count(), before + 2);
  assert.deepEqual(await a.actor.db.course.findUnique({ where: { id: existing.id } }), existing);
  assert.equal(await a.actor.db.curriculum.count(), 0); assert.equal(await a.actor.db.curriculumCourse.count(), 0);
  assert.equal(await a.actor.db.courseOffering.count(), 0); assert.equal(await a.actor.db.courseRegistration.count(), 0);
  assert.deepEqual(await confirmCourseImport(a.actor, upload, true), { created: 0, existing: 3 });
});

it("rejects duplicate rows, invalid values and unknown departments without partial imports", async () => {
  const upload = csv("DUP 101,First,3,CS,\ndup 101,Second,2,CS,\nINVALID 101,Bad,1.5,UNKNOWN,\n");
  const preview = await previewCourseImport(a.actor, upload);
  assert.ok(preview.errors.some(error => /duplicated/.test(error.message)));
  assert.ok(preview.errors.some(error => /whole number/.test(error.message)));
  assert.ok(preview.errors.some(error => /unknown or ambiguous/.test(error.message)));
  await assert.rejects(confirmCourseImport(a.actor, upload, true));
  assert.equal(await a.actor.db.course.count({ where: { code: { in: ["DUP 101", "INVALID 101"] } } }), 0);
});

it("rejects conflicting or archived existing courses and revalidates stale previews", async () => {
  const course = (await createCourse(a.actor, { code: "CHECK 101", title: "Correct title", creditUnits: 3, departmentId: a.department.id, description: "Original" })).course;
  const conflict = await previewCourseImport(a.actor, csv("CHECK 101,Wrong title,4,CS,Changed\n"));
  assert.ok(conflict.errors.some(error => /conflicts with Course Management/.test(error.message)));
  assert.ok(conflict.errors.some(error => /different description/.test(error.message)));
  const upload = csv("CHECK 101,Correct title,3,CS,Original\nAFTERCHECK 101,New,3,CS,\n");
  assert.equal((await previewCourseImport(a.actor, upload)).errors.length, 0);
  await a.actor.db.course.update({ where: { id: course.id }, data: { isActive: false } });
  await assert.rejects(confirmCourseImport(a.actor, upload, true), /archived/);
  assert.equal(await a.actor.db.course.count({ where: { code: "AFTERCHECK 101" } }), 0);
  assert.equal((await a.actor.db.course.findUniqueOrThrow({ where: { id: course.id } })).title, "Correct title");
});

it("imports actual Excel files and reuses case-insensitive existing codes without changing them", async () => {
  const existing = await a.actor.db.course.create({ data: { code: "legacy 101", title: "Legacy", creditUnits: 3, departmentId: a.department.id } });
  const workbook = new ExcelJS.Workbook(); const sheet = workbook.addWorksheet("Courses");
  sheet.addRow([...COURSE_IMPORT_HEADERS]); sheet.addRow(["LEGACY 101", "Legacy", 3, "CS", "", ""]); sheet.addRow(["EXCEL 101", "Excel course", 2, "CS", "", "Description"]);
  const upload = new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "courses.xlsx");
  assert.deepEqual((await previewCourseImport(a.actor, upload)).errors, []);
  assert.deepEqual(await confirmCourseImport(a.actor, upload, true), { created: 1, existing: 1 });
  assert.equal(await a.actor.db.course.count({ where: { code: { equals: "LEGACY 101", mode: "insensitive" } } }), 1);
  assert.equal((await a.actor.db.course.findUniqueOrThrow({ where: { id: existing.id } })).code, "legacy 101");
});

it("isolates institutions and rejects non-DAPU imports", async () => {
  await createCourse(b.actor, { code: "FOREIGN 101", title: "Foreign", creditUnits: 3, departmentId: b.department.id });
  const upload = csv("FOREIGN 101,Our course,2,CS,\n");
  assert.equal((await previewCourseImport(a.actor, upload)).newCourses, 1);
  await confirmCourseImport(a.actor, upload, true);
  assert.equal(await a.actor.db.course.count({ where: { code: "FOREIGN 101" } }), 1);
  assert.equal((await b.actor.db.course.findFirstOrThrow({ where: { code: "FOREIGN 101" } })).title, "Foreign");
  await assert.rejects(previewCourseImport({ ...a.actor, role: "faculty" }, upload), /Only DAPU/);
  await assert.rejects(confirmCourseImport({ ...a.actor, role: "student" }, upload, true), /Only DAPU/);
});

it("serializes catalogue and curriculum imports so concurrent requests share one Course", async () => {
  const draft = await createCurriculumDraft(a.actor, { name: "Concurrent import" }, randomUUID());
  const catalogue = csv("CROSS 101,Shared new course,3,CS,\n");
  const allocations = new File([IMPORT_TEMPLATE + "CROSS 101,Shared new course,3,CS,CSC,100,Autumn,CORE\n"], "allocations.csv");
  await Promise.all([confirmCourseImport(a.actor, catalogue, true), confirmCurriculumImport(a.actor, draft.id, allocations, true)]);
  assert.equal(await a.actor.db.course.count({ where: { code: "CROSS 101" } }), 1);
  assert.equal((await a.actor.db.course.findFirstOrThrow({ where: { code: "CROSS 101" } })).programmeId, null);
  assert.equal(await a.actor.db.curriculumCourse.count({ where: { curriculumId: draft.id } }), 1);
});

it("rolls back earlier batches if a later database write fails", async () => {
  const fn = `course_import_failure_${tag}`;
  await elearningDb.$executeRawUnsafe(`CREATE FUNCTION "${fn}"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW."institutionId" = '${a.actor.institutionId}' AND NEW."code" = 'BATCH FAIL 101' THEN IF (SELECT count(*) FROM "Course" WHERE "institutionId" = '${a.actor.institutionId}' AND "code" LIKE 'BATCH %') = 100 THEN RAISE EXCEPTION 'Forced import failure after 100 rows'; END IF; END IF; RETURN NEW; END $$`);
  await elearningDb.$executeRawUnsafe(`CREATE TRIGGER "${fn}" BEFORE INSERT ON "Course" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`);
  try {
    const body = Array.from({ length: 100 }, (_, i) => `BATCH ${String(i).padStart(3, "0")},Batch course ${i},3,,\n`).join("") + "BATCH FAIL 101,Last row,3,,\n";
    await assert.rejects(confirmCourseImport(a.actor, csv(body), true), /Forced import failure after 100 rows/);
    assert.equal(await a.actor.db.course.count({ where: { code: { startsWith: "BATCH " } } }), 0);
  } finally {
    await elearningDb.$executeRawUnsafe(`DROP TRIGGER "${fn}" ON "Course"`);
    await elearningDb.$executeRawUnsafe(`DROP FUNCTION "${fn}"()`);
  }
});

const programmeCsv = (body: string) => new File([`${COURSE_IMPORT_HEADERS.join(",")}\n${body}`], "programme-courses.csv");
it("imports owning programmes, including programme-only and fully shared courses, without allocations", async () => {
  const before = await a.actor.db.curriculumCourse.count();
  const upload = programmeCsv("OWNER 101,Owned course,3,CS,CSC,Owned description\nOWNER 102,Programme only,2,,csc,\nOWNER 103,Shared course,2,,,\n");
  assert.deepEqual((await previewCourseImport(a.actor, upload)).errors, []);
  assert.deepEqual(await confirmCourseImport(a.actor, upload, true), { created: 3, existing: 0 });
  assert.equal((await a.actor.db.course.findFirstOrThrow({ where: { code: "OWNER 101" } })).programmeId, a.programme.id);
  const programmeOnly = await a.actor.db.course.findFirstOrThrow({ where: { code: "OWNER 102" } });
  assert.equal(programmeOnly.programmeId, a.programme.id); assert.equal(programmeOnly.departmentId, null);
  const shared = await a.actor.db.course.findFirstOrThrow({ where: { code: "OWNER 103" } });
  assert.equal(shared.programmeId, null); assert.equal(shared.departmentId, null);
  assert.deepEqual(await confirmCourseImport(a.actor, upload, true), { created: 0, existing: 3 });
  assert.equal(await a.actor.db.curriculumCourse.count(), before);
});

it("blocks unknown, foreign and mismatched programme codes atomically", async () => {
  const college = await a.actor.db.college.findFirstOrThrow();
  const department = await a.actor.db.department.create({ data: { code: "OTHER", name: "Other department", collegeId: college.id } });
  await a.actor.db.programme.create({ data: { code: "OTHERP", name: "Other programme", departmentId: department.id } });
  await b.actor.db.programme.create({ data: { code: "FOREIGNP", name: "Foreign programme", departmentId: b.department.id } });
  const upload = programmeCsv("BADPROG 101,Unknown,3,CS,MISSING,\nBADPROG 102,Foreign,3,CS,FOREIGNP,\nBADPROG 103,Mismatch,3,CS,OTHERP,\nBADPROG 104,Valid,3,CS,CSC,\n");
  const preview = await previewCourseImport(a.actor, upload);
  assert.ok(preview.errors.some(error => /MISSING.*unknown/.test(error.message)));
  assert.ok(preview.errors.some(error => /FOREIGNP.*unknown/.test(error.message)));
  assert.ok(preview.errors.some(error => /programme must belong/.test(error.message)));
  await assert.rejects(confirmCourseImport(a.actor, upload, true));
  assert.equal(await a.actor.db.course.count({ where: { code: { startsWith: "BADPROG " } } }), 0);
});

it("rejects programme conflicts and rechecks changed programme ownership after preview", async () => {
  const upload = programmeCsv("OWNER 101,Owned course,3,CS,,Owned description\n");
  assert.ok((await previewCourseImport(a.actor, upload)).errors.some(error => /different owning programme/.test(error.message)));
  const valid = programmeCsv("OWNER 101,Owned course,3,CS,CSC,Owned description\nLATERPROG 101,New course,3,CS,CSC,\n");
  assert.deepEqual((await previewCourseImport(a.actor, valid)).errors, []);
  await a.actor.db.course.updateMany({ where: { code: "OWNER 101" }, data: { programmeId: null } });
  await assert.rejects(confirmCourseImport(a.actor, valid, true), /different owning programme/);
  assert.equal(await a.actor.db.course.count({ where: { code: "LATERPROG 101" } }), 0);
});

it("imports zero-credit courses but rejects blank units without partially creating records", async () => {
  const zero = programmeCsv("ZEROIMPORT 101,Zero-credit import,0,CS,CSC,\n");
  assert.deepEqual((await previewCourseImport(a.actor, zero)).errors, []);
  await confirmCourseImport(a.actor, zero, true);
  assert.equal((await a.actor.db.course.findFirstOrThrow({ where: { code: "ZEROIMPORT 101" } })).creditUnits, 0);
  assert.deepEqual(await confirmCourseImport(a.actor, zero, true), { created: 0, existing: 1 });
  const invalid = programmeCsv("ZEROBLANK 101,Missing units,,CS,CSC,\nZEROBLANK 102,Valid zero,0,CS,CSC,\n");
  assert.ok((await previewCourseImport(a.actor, invalid)).errors.some(error => /whole number from 0 to 30/.test(error.message)));
  await assert.rejects(confirmCourseImport(a.actor, invalid, true));
  assert.equal(await a.actor.db.course.count({ where: { code: { startsWith: "ZEROBLANK " } } }), 0);
});
