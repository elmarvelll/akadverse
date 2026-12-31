import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import ExcelJS from "exceljs";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { memberAccount, courseScenario } from "@tests/helpers/elearning-fixtures";
import { addCurriculumAllocations, archiveCurriculumVersion, changeCurriculumAllocation, createCurriculumDraft, duplicateCurriculumVersion, editCurriculumDraft, getCurriculumVersion, listCurriculumAllocations, listCurriculumVersions, publishCurriculumVersion, type CurriculumActor } from "../curriculum-management.service";
import { confirmCurriculumImport, previewCurriculumImport } from "../curriculum-import.service";
import { IMPORT_HEADERS, IMPORT_TEMPLATE } from "../curriculum-import-file";
import { createCourse } from "../course-structure.service";
import { deleteUnusedCourse, listManagedCourses, setCourseActive } from "../course-management.service";
import { loadCurriculum } from "@/services/e-learning/shared/curriculum/load-curriculum";
import { saveCourseSelection } from "../curriculum/save-course-selection";

const tag = testTag();
async function school(label: string) {
  const institution = await createTestInstitution(tag, label, { elearningEnabled: true });
  await elearningDb.academicWorkspace.create({ data: { institutionId: institution.id, isReady: true, semesterNames: ["Autumn", "Spring"] } });
  const actor: CurriculumActor = { institutionId: institution.id, db: scopeAcademicDatabase(institution.id), role: "dapu", userId: await memberAccount(institution.id, "dapu") };
  const college = await actor.db.college.create({ data: { code: "SCI", name: "Science" } });
  const department = await actor.db.department.create({ data: { collegeId: college.id, code: "CS", name: "Computing" } });
  const otherDepartment = await actor.db.department.create({ data: { collegeId: college.id, code: "ENG", name: "Engineering" } });
  const p = await actor.db.programme.create({ data: { code: "CSC", name: "Computer Science", departmentId: department.id, durationYears: 4 } });
  const p2 = await actor.db.programme.create({ data: { code: "CEN", name: "Computer Engineering", departmentId: otherDepartment.id, durationYears: 5 } });
  const course = (await createCourse(actor, { code: "CSC 101", title: "Computing", creditUnits: 3, departmentId: department.id })).course;
  return { actor, college, department, p, p2, course };
}
let a: Awaited<ReturnType<typeof school>>, b: typeof a;
before(async () => { a = await school("curriculum-a"); b = await school("curriculum-b"); });
after(async () => { await removeTestData(tag); await elearningDb.$disconnect(); });
const draft = (actor = a.actor) => createCurriculumDraft(actor, { name: `Blueprint ${randomUUID()}`, source: "Official university edition" }, randomUUID());
const input = () => ({ programmeId: a.p.id, level: 100, semester: "Autumn", courseType: "CORE" });
const file = (body: string) => new File([IMPORT_TEMPLATE + body], "allocations.csv");

it("creates and edits drafts without any academic session; replaying creation is idempotent", async () => {
  assert.equal(await a.actor.db.academicSession.count(), 0);
  const key = randomUUID();
  const [c, same] = await Promise.all([createCurriculumDraft(a.actor, { name: "Session independent" }, key), createCurriculumDraft(a.actor, { name: "Session independent" }, key)]);
  assert.equal(c.id, same.id); assert.equal(c.programmeId, null); assert.equal(c.semesterId, null);
  await editCurriculumDraft(a.actor, c.id, { name: "Edited", description: "Description" });
  assert.equal((await getCurriculumVersion(a.actor, c.id)).name, "Edited");
});

it("allocates one Course to multiple programmes, levels and semesters, with database uniqueness", async () => {
  const c = await draft();
  await addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]);
  await addCurriculumAllocations(a.actor, c.id, { ...input(), programmeId: a.p2.id }, [a.course.id]);
  await addCurriculumAllocations(a.actor, c.id, { ...input(), level: 200, semester: "Spring" }, [a.course.id]);
  assert.equal(await a.actor.db.course.count({ where: { code: a.course.code } }), 1);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]), /already allocated/);
  const row = await a.actor.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: c.id } });
  await assert.rejects(a.actor.db.curriculumCourse.create({ data: { curriculumId: c.id, courseId: row.courseId, programmeId: row.programmeId, semesterSlotId: row.semesterSlotId, level: row.level, creditUnits: 3 } }), e => (e as { code?: string }).code === "P2002");
  const overview = await listCurriculumVersions(a.actor);
  const v = overview.versions.find(v => v.id === c.id)!;
  assert.equal(v.uniqueCourses, 1); assert.equal(v.allocations, 3); assert.equal(v.programmes, 2);
  const filtered = await listCurriculumAllocations(a.actor, c.id, { programme: a.p2.id, college: a.college.id, department: a.p2.departmentId, level: "100", semester: "Autumn", type: "CORE" });
  assert.equal(filtered.total, 1); assert.equal(filtered.creditUnits, 3);
  assert.equal(filtered.rows[0].course.departmentId, a.department.id);
  assert.notEqual(filtered.rows[0].course.departmentId, filtered.rows[0].programme?.departmentId);
  const catalogue = (await listManagedCourses(a.actor)).find(row => row.id === a.course.id)!;
  assert.ok(catalogue.curriculumCourses.some(row => row.curriculum.programme.id === a.p2.id));
});

it("reuses inline course creation atomically and prevents inactive or foreign courses and invalid contexts", async () => {
  const c = await draft();
  await addCurriculumAllocations(a.actor, c.id, input(), [], { code: "INLINE 101", title: "Inline course", creditUnits: 2, departmentId: a.department.id });
  assert.ok((await listManagedCourses(a.actor)).find(row => row.code === "INLINE 101"));
  const inline = await a.actor.db.course.findFirstOrThrow({ where: { code: "INLINE 101" } });
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, input(), [inline.id], { code: "ROLLBACK AFTER CREATE", title: "Rollback", creditUnits: 2 }), /already allocated/);
  assert.equal(await a.actor.db.course.count({ where: { code: "ROLLBACK AFTER CREATE" } }), 0);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, input(), [], { code: "INLINE 101", title: "Duplicate", creditUnits: 2 }), /already exists/);
  const before = await a.actor.db.course.count();
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, { ...input(), level: 900 }, [], { code: "ROLLBACK", title: "Must roll back", creditUnits: 2 }), /choose a level/);
  assert.equal(await a.actor.db.course.count(), before);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, input(), [b.course.id]), /active courses/);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, { ...input(), programmeId: b.p.id }, [a.course.id]), /not found/);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, { ...input(), semester: "Unknown" }, [a.course.id]), /configured semesters/);
  await setCourseActive(a.actor, a.course.id, false);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]), /active courses/);
  await setCourseActive(a.actor, a.course.id, true);
});

it("preserves published curricula, copies allocations without copying Courses, and allocates concurrent version numbers", async () => {
  const c = await draft(); await addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]);
  const registrations = await a.actor.db.courseRegistration.count(); const offerings = await a.actor.db.courseOffering.count();
  await publishCurriculumVersion(a.actor, c.id);
  assert.equal(await a.actor.db.courseRegistration.count(), registrations); assert.equal(await a.actor.db.courseOffering.count(), offerings);
  await assert.rejects(editCurriculumDraft(a.actor, c.id, { name: "Rewrite" }), /Duplicate/);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, { ...input(), semester: "Spring" }, [a.course.id]), /Duplicate/);
  const count = await a.actor.db.course.count();
  const copies = await Promise.all([duplicateCurriculumVersion(a.actor, c.id), duplicateCurriculumVersion(a.actor, c.id)]);
  assert.deepEqual(copies.map(c => c.version).sort(), [2, 3]);
  assert.equal(copies[0].previousVersionId, c.id); assert.equal(copies[0].status, "SAVED"); assert.equal(copies[0].publishedAt, null);
  assert.equal(await a.actor.db.course.count(), count);
  const row = await a.actor.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: copies[0].id } });
  await changeCurriculumAllocation(a.actor, copies[0].id, row.id, "remove");
  assert.equal(await a.actor.db.curriculumCourse.count({ where: { curriculumId: c.id } }), 1);
  assert.ok(await a.actor.db.course.findUnique({ where: { id: a.course.id } }));
  await archiveCurriculumVersion(a.actor, c.id); await archiveCurriculumVersion(a.actor, c.id, true);
  assert.equal((await getCurriculumVersion(a.actor, c.id)).status, "PUBLISHED");
  await assert.rejects(editCurriculumDraft(a.actor, c.id, { name: "Rewrite after restore" }), /Duplicate/);
});

it("supports draft allocation edits, inactive filters and safe removal without deleting courses", async () => {
  const c = await draft(); await addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]);
  const row = await a.actor.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: c.id } });
  await changeCurriculumAllocation(a.actor, c.id, row.id, "edit", { ...input(), programmeId: a.p2.id, semester: "Spring", level: 500, courseType: "ELECTIVE" });
  await changeCurriculumAllocation(a.actor, c.id, row.id, "deactivate");
  assert.equal((await listCurriculumAllocations(a.actor, c.id)).total, 0);
  assert.equal((await listCurriculumAllocations(a.actor, c.id, { active: "inactive" })).total, 1);
  await changeCurriculumAllocation(a.actor, c.id, row.id, "activate");
  await assert.rejects(deleteUnusedCourse(a.actor, a.course.id), /Archive it instead/);
  await changeCurriculumAllocation(a.actor, c.id, row.id, "remove");
  assert.ok(await a.actor.db.course.findUnique({ where: { id: a.course.id } }));
});

it("serializes concurrent allocations and refuses empty, archived or ineligible publication", async () => {
  const c = await draft();
  await assert.rejects(publishCurriculumVersion(a.actor, c.id), /at least one/);
  const results = await Promise.allSettled([addCurriculumAllocations(a.actor, c.id, input(), [a.course.id]), addCurriculumAllocations(a.actor, c.id, input(), [a.course.id])]);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
  assert.equal(await a.actor.db.curriculumCourse.count({ where: { curriculumId: c.id } }), 1);
  await setCourseActive(a.actor, a.course.id, false);
  await assert.rejects(publishCurriculumVersion(a.actor, c.id), /archived/);
  await setCourseActive(a.actor, a.course.id, true);
  await archiveCurriculumVersion(a.actor, c.id);
  await assert.rejects(addCurriculumAllocations(a.actor, c.id, { ...input(), semester: "Spring" }, [a.course.id]), /Duplicate/);
  await assert.rejects(publishCurriculumVersion(a.actor, c.id), /Duplicate/);
  await archiveCurriculumVersion(a.actor, c.id, true);
  await publishCurriculumVersion(a.actor, c.id);
  assert.equal((await getCurriculumVersion(a.actor, c.id)).status, "PUBLISHED");
});

it("previews CSV without writes, then confirms new and existing courses in one transaction", async () => {
  const c = await draft();
  const upload = file("CSC 101,Computing,3,CS,CSC,100,Autumn,CORE\nIMPORTED 201,Imported course,2,CS,CEN,200,Spring,ELECTIVE\nIMPORTED 201,Imported course,2,CS,CSC,200,Spring,CORE\n");
  const courses = await a.actor.db.course.count(); const slots = await a.actor.db.semesterSlot.count();
  const preview = await previewCurriculumImport(a.actor, c.id, upload);
  assert.deepEqual(preview.errors, []); assert.equal(preview.newCourses, 1); assert.equal(preview.existingCourses, 1);
  assert.equal(await a.actor.db.course.count(), courses); assert.equal(await a.actor.db.semesterSlot.count(), slots); assert.equal(await a.actor.db.curriculumCourse.count({ where: { curriculumId: c.id } }), 0);
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, upload, false), /explicitly confirm/);
  const result = await confirmCurriculumImport(a.actor, c.id, upload, true);
  assert.equal(result.allocations, 3); assert.equal(await a.actor.db.course.count(), courses + 1);
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, upload, true), /already allocated/);
});

it("reports duplicate/conflicting rows, unknown identifiers and invalid semesters/levels without partial writes", async () => {
  const c = await draft();
  const upload = file("CSC 101,Wrong title,4,CS,CSC,100,Autumn,CORE\nCSC 101,Computing,3,CS,CSC,100,Autumn,CORE\nNEWBAD,New course,3,FOREIGN,UNKNOWN,900,Alpha,NOTATYPE\n");
  const preview = await previewCurriculumImport(a.actor, c.id, upload);
  assert.ok(preview.errors.some(e => /conflicts with Course Management/.test(e.message)));
  assert.ok(preview.errors.some(e => /already allocated/.test(e.message)));
  assert.ok(preview.errors.some(e => /does not exist/.test(e.message)));
  assert.ok(preview.errors.some(e => /not configured/.test(e.message)));
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, upload, true));
  assert.equal(await a.actor.db.course.count({ where: { code: "NEWBAD" } }), 0);
  assert.equal(await a.actor.db.curriculumCourse.count({ where: { curriculumId: c.id } }), 0);
});

it("reuses a newly imported course across concurrent imports into different drafts", async () => {
  const first = await draft(), second = await draft();
  const upload = file("CONCURRENT 101,Concurrent import,3,CS,CSC,100,Autumn,CORE\n");
  const results = await Promise.all([confirmCurriculumImport(a.actor, first.id, upload, true), confirmCurriculumImport(a.actor, second.id, upload, true)]);
  assert.equal(results.reduce((n, r) => n + r.newCourses, 0), 1);
  assert.equal(await a.actor.db.course.count({ where: { code: "CONCURRENT 101" } }), 1);
  const rows = await a.actor.db.curriculumCourse.findMany({ where: { curriculumId: { in: [first.id, second.id] } } });
  assert.equal(rows.length, 2); assert.equal(rows[0].courseId, rows[1].courseId);
});

it("imports a real Excel workbook and revalidates stale previews after course changes", async () => {
  const c = await draft(); const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Allocations");
  sheet.addRow(IMPORT_HEADERS); sheet.addRow(["EXCEL 101", "Excel course", 3, "CS", "CSC", 100, "Autumn", "CORE"]);
  const upload = new File([new Uint8Array(await book.xlsx.writeBuffer())], "allocations.xlsx");
  assert.equal((await previewCurriculumImport(a.actor, c.id, upload)).errors.length, 0);
  await confirmCurriculumImport(a.actor, c.id, upload, true);
  assert.equal(await a.actor.db.course.count({ where: { code: "EXCEL 101" } }), 1);
  const stale = file("CSC 101,Computing,3,CS,CSC,100,Spring,CORE\n");
  assert.equal((await previewCurriculumImport(a.actor, c.id, stale)).errors.length, 0);
  await setCourseActive(a.actor, a.course.id, false);
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, stale, true), /archived/);
  await setCourseActive(a.actor, a.course.id, true);
});

it("denies cross-institution reads/writes and non-DAPU mutations", async () => {
  const c = await draft();
  await assert.rejects(getCurriculumVersion(b.actor, c.id), /not found/);
  await assert.rejects(editCurriculumDraft(b.actor, c.id, { name: "Foreign" }), /not found/);
  await assert.rejects(duplicateCurriculumVersion(b.actor, c.id), /not found/);
  await assert.rejects(publishCurriculumVersion(b.actor, c.id), /not found/);
  await assert.rejects(createCurriculumDraft({ ...a.actor, role: "faculty" }, { name: "No access" }, randomUUID()), /Only DAPU/);
  await assert.rejects(addCurriculumAllocations({ ...a.actor, role: "student" }, c.id, input(), [a.course.id]), /Only DAPU/);
  const slot = await b.actor.db.semesterSlot.upsert({ where: { institutionId_name: { institutionId: b.actor.institutionId, name: "Autumn" } }, create: { name: "Autumn", sequence: 1 }, update: {} });
  await assert.rejects(a.actor.db.curriculumCourse.create({ data: { curriculumId: c.id, courseId: a.course.id, programmeId: a.p.id, semesterSlotId: slot.id, level: 100, creditUnits: 3 } }));
});

it("keeps legacy teaching records and registrations intact when copying and publishing a blueprint", async () => {
  const legacy = await courseScenario({ school: { id: a.actor.institutionId }, semesterName: "Autumn" });
  assert.ok(legacy.ctx.semester);
  const before = await a.actor.db.courseRegistrationItem.count();
  const offering = await a.actor.db.courseOffering.findUniqueOrThrow({ where: { id: legacy.offering.id }, include: { curriculumCourse: true } });
  await a.actor.db.curriculumCourse.update({ where: { id: offering.curriculumCourse.id }, data: { level: 100 } });
  const original = await loadCurriculum(a.actor, offering.curriculumCourse.curriculumId);
  const copy = await duplicateCurriculumVersion(a.actor, original.id);
  await publishCurriculumVersion(a.actor, copy.id);
  assert.equal(await a.actor.db.courseRegistrationItem.count(), before);
  assert.equal((await loadCurriculum(a.actor, original.id)).status, "PUBLISHED");
  await assert.rejects(loadCurriculum(a.actor, copy.id), /no operational/);
  await assert.rejects(a.actor.db.curriculum.delete({ where: { id: original.id } }));
  // The compatibility trigger fills programme and slot for legacy Course Structure saves.
  const programme = await a.actor.db.programme.findUniqueOrThrow({ where: { id: original.programmeId } });
  const department = await a.actor.db.department.findUniqueOrThrow({ where: { id: programme.departmentId } });
  const reusable = (await createCourse(a.actor, { code: `LEGACY ${tag}`, title: "Legacy elective", creditUnits: 2 })).course;
  const spring = await a.actor.db.semester.create({ data: { academicSessionId: original.academicSessionId, name: "Spring", sequence: 2, startDate: new Date("2027-02-01"), endDate: new Date("2027-06-30") } });
  const saved = await saveCourseSelection(a.actor, a.actor.userId, { programmeId: programme.id, departmentId: department.id, collegeId: department.collegeId, level: 200, academicSessionId: original.academicSessionId, semesterId: spring.id }, { ccmasCourseIds: [], electiveCourseIds: [reusable.id] });
  const savedAllocation = await a.actor.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: saved.curriculumId } });
  assert.equal(savedAllocation.programmeId, programme.id); assert.ok(savedAllocation.semesterSlotId);
});

it("preserves zero-unit allocations from inline creation and CSV/Excel imports", async () => {
  const c = await draft();
  await addCurriculumAllocations(a.actor, c.id, input(), [], { code: "ZERO INLINE", title: "Zero-credit inline course", creditUnits: 0 });
  const inline = await a.actor.db.course.findFirstOrThrow({ where: { code: "ZERO INLINE" } });
  assert.equal(inline.creditUnits, 0);
  assert.equal((await a.actor.db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: c.id, courseId: inline.id } })).creditUnits, 0);
  assert.deepEqual((await previewCurriculumImport(a.actor, c.id, file("ZERO CSV,Zero-credit CSV course,0,CS,CSC,100,Autumn,CORE\n"))).errors, []);
  await confirmCurriculumImport(a.actor, c.id, file("ZERO CSV,Zero-credit CSV course,0,CS,CSC,100,Autumn,CORE\n"), true);
  const workbook = new ExcelJS.Workbook(); const sheet = workbook.addWorksheet("Allocations");
  sheet.addRow([...IMPORT_HEADERS]); sheet.addRow(["ZERO XLSX", "Zero-credit Excel course", 0, "CS", "CSC", 100, "Autumn", "CORE"]);
  await confirmCurriculumImport(a.actor, c.id, new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "zero.xlsx"), true);
  const allocations = await listCurriculumAllocations(a.actor, c.id, {});
  assert.equal(allocations.total, 3); assert.equal(allocations.creditUnits, 0);
  assert.ok(allocations.rows.every(row => row.creditUnits === 0));
  const invalid = file("ZERO MISSING,Missing credit units,,CS,CSC,100,Autumn,CORE\n");
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, invalid, true), /whole number from 0 to 30/);
  assert.equal(await a.actor.db.course.count({ where: { code: "ZERO MISSING" } }), 0);
});

it("imports full programme names and Compulsory from CSV/Excel, preserving the existing academic type", async () => {
  const c = await draft();
  const csv = file("FULLNAME 101,Named programme course,0,CS,cOmPuTeR   SciEnCe,100,Autumn,Compulsory\n");
  const before = await a.actor.db.course.count();
  const preview = await previewCurriculumImport(a.actor, c.id, csv);
  assert.deepEqual(preview.errors, []); assert.equal(preview.rows[0].programme, "Computer Science"); assert.equal(preview.rows[0].courseType, "COMPULSORY");
  assert.equal(await a.actor.db.course.count(), before);
  await confirmCurriculumImport(a.actor, c.id, csv, true);
  const workbook = new ExcelJS.Workbook(), sheet = workbook.addWorksheet("Allocations");
  sheet.addRow(IMPORT_HEADERS); sheet.addRow(["FULLNAME 102", "Excel full programme name", 2, "CS", "Computer Science", 200, "Spring", "COMPULSORY"]);
  await confirmCurriculumImport(a.actor, c.id, new File([new Uint8Array(await workbook.xlsx.writeBuffer())], "names.xlsx"), true);
  const compulsory = await listCurriculumAllocations(a.actor, c.id, { type: "COMPULSORY" });
  assert.equal(compulsory.total, 2); assert.ok(compulsory.rows.every(row => row.courseType === "CORE" && row.programmeId === a.p.id));
  assert.equal((await listCurriculumAllocations(a.actor, c.id, { type: "Compulsory" })).total, 2);
  assert.equal((await listCurriculumAllocations(a.actor, c.id, { type: "CORE" })).total, 2);
  assert.equal((await listCurriculumAllocations(a.actor, c.id, { type: "ELECTIVE" })).total, 0);
  await changeCurriculumAllocation(a.actor, c.id, compulsory.rows[0].id, "edit", { ...input(), courseType: "Compulsory" });
  assert.equal((await a.actor.db.curriculumCourse.findUniqueOrThrow({ where: { id: compulsory.rows[0].id } })).courseType, "CORE");
});

it("resolves legacy codes and full names to the same programme and duplicate-allocation checks", async () => {
  const c = await draft();
  const header = IMPORT_TEMPLATE.replace("programme name", "programme");
  const legacy = new File([header + "NAMELEGACY 101,Legacy-compatible course,3,CS,CSC,100,Autumn,CORE\n"], "legacy.csv");
  await confirmCurriculumImport(a.actor, c.id, legacy, true);
  const repeated = file("NAMELEGACY 101,Legacy-compatible course,3,CS,Computer Science,100,Autumn,COMPULSORY\n");
  assert.ok((await previewCurriculumImport(a.actor, c.id, repeated)).errors.some(error => /already allocated/.test(error.message)));
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, repeated, true), /already allocated/);
  assert.equal(await a.actor.db.course.count({ where: { code: "NAMELEGACY 101" } }), 1);
});

it("rejects unknown, foreign and ambiguous programme names without partial course creation", async () => {
  const c = await draft();
  await b.actor.db.programme.create({ data: { code: "FOREIGNNAME", name: "Foreign-only full programme name", departmentId: b.department.id } });
  await a.actor.db.programme.create({ data: { code: "DUPNAME", name: a.p.name, departmentId: a.p2.departmentId } });
  const upload = file("BADNAME 101,Unknown,3,CS,Unknown programme name,100,Autumn,COMPULSORY\nBADNAME 102,Foreign,3,CS,Foreign-only full programme name,100,Autumn,COMPULSORY\nBADNAME 103,Ambiguous,3,CS,Computer Science,100,Autumn,COMPULSORY\nBADNAME 104,Otherwise valid,3,CS,Computer Engineering,100,Autumn,COMPULSORY\n");
  const preview = await previewCurriculumImport(a.actor, c.id, upload);
  assert.ok(preview.errors.some(error => /Unknown programme name.*full programme name/.test(error.message)));
  assert.ok(preview.errors.some(error => /Foreign-only full programme name.*full programme name/.test(error.message)));
  assert.ok(preview.errors.some(error => /Computer Science.*ambiguous/.test(error.message)));
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, upload, true));
  assert.equal(await a.actor.db.course.count({ where: { code: { startsWith: "BADNAME " } } }), 0);
});

it("refuses name/code collisions and rechecks programme name changes after preview", async () => {
  const c = await draft();
  await a.actor.db.programme.create({ data: { code: "ALIASNAME", name: "Original alias programme", departmentId: a.department.id } });
  await a.actor.db.programme.create({ data: { code: "OTHERALIAS", name: "ALIASNAME", departmentId: a.p2.departmentId } });
  const collision = file("COLLISION 101,Ambiguous alias,3,CS,ALIASNAME,100,Autumn,COMPULSORY\n");
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, collision, true), /ambiguous/);
  const programme = await a.actor.db.programme.create({ data: { code: "RENAMED", name: "Programme before rename", departmentId: a.department.id } });
  const upload = file("RENAMED 101,Stale programme name,3,CS,Programme before rename,100,Autumn,COMPULSORY\n");
  assert.deepEqual((await previewCurriculumImport(a.actor, c.id, upload)).errors, []);
  await a.actor.db.programme.update({ where: { id: programme.id }, data: { name: "Programme after rename" } });
  await assert.rejects(confirmCurriculumImport(a.actor, c.id, upload, true), /full programme name/);
  assert.equal(await a.actor.db.course.count({ where: { code: { in: ["COLLISION 101", "RENAMED 101"] } } }), 0);
});
