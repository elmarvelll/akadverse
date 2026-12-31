import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { importGuide, importGuideExample, importGuideText, courseTypeGuidance, type ImportReferences } from "../components/import-guides";
import ImportWorkspaceTabs from "../components/ImportWorkspaceTabs";
import { COURSE_IMPORT_HEADERS } from "@/services/e-learning/courses/course-import-template";
import { IMPORT_HEADERS } from "@/services/e-learning/courses/curriculum-import-template";
import { COURSE_TYPE_OPTIONS } from "@/services/e-learning/courses/curriculum-course-types";
import { readCourseImport } from "@/services/e-learning/courses/course-import-file";
import { readCurriculumImport } from "@/services/e-learning/courses/curriculum-import-file";

const references: ImportReferences = { departments: [{ code: "EIE", name: "Electrical Engineering" }], programmes: [{ code: "EEE", name: "Electrical, Electronics Engineering", durationYears: 5, departmentCode: "EIE" }], semesters: ["Alpha", "Omega"] };
it("documents the actual column order and separates catalogue codes from allocation full names", () => {
  assert.deepEqual(importGuide("courses").columns.map(column => column.name), [...COURSE_IMPORT_HEADERS]);
  assert.deepEqual(importGuide("curriculum").columns.map(column => column.name), IMPORT_HEADERS);
  assert.match(importGuide("courses").columns.find(column => column.name === "owning programme")!.description, /programme CODE/);
  assert.match(importGuide("curriculum").columns.find(column => column.name === "programme name")!.description, /FULL programme name/);
  assert.deepEqual(courseTypeGuidance.map(type => type.value), COURSE_TYPE_OPTIONS.map(type => type.value));
});
it("exports shareable guides with required values, zero-unit rules and actual institution references", () => {
  const guide = importGuideText("curriculum", references);
  for (const value of ["COMPULSORY", "ELECTIVE", "OPTIONAL", "Alpha", "Omega", references.programmes[0].name, "EIE: Electrical Engineering", "0 to 30", "blank field is not", "2,000", "512 KB", "Preview import", "Confirm import"]) assert.ok(guide.includes(value), value);
  assert.match(guide, /without formulas, dates or hyperlinks/);
  assert.match(guide, /all rows together or rolls the entire attempt back/);
  const catalogue = importGuideText("courses", references);
  assert.match(catalogue, /EEE: Electrical, Electronics Engineering/);
  assert.match(catalogue, /one row per course code/);
  assert.match(catalogue, /Imports do not overwrite/);
});
it("provides valid CSV example shapes, including quoted programme names and explicit zero units", async () => {
  const [course] = await readCourseImport(new File([importGuideExample("courses", references)], "example.csv"));
  assert.equal(course.creditUnits, 0); assert.equal(course.department, ""); assert.equal(course.programme, "");
  const [allocation] = await readCurriculumImport(new File([importGuideExample("curriculum", references)], "example.csv"));
  assert.equal(allocation.programme, references.programmes[0].name); assert.equal(allocation.courseType, "COMPULSORY"); assert.equal(allocation.semester, "Alpha"); assert.equal(allocation.creditUnits, 0);
});
it("renders accessible Import and Guidelines tabs with upload controls initially active", () => {
  const html = renderToStaticMarkup(<ImportWorkspaceTabs kind="curriculum" references={references}><input aria-label="Selected file" type="file" /></ImportWorkspaceTabs>);
  assert.match(html, /role="tablist"/); assert.equal((html.match(/role="tab"/g) ?? []).length, 2);
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 2);
  assert.match(html, /aria-selected="true"/); assert.match(html, /aria-selected="false"/);
  assert.match(html, /Guidelines/); assert.match(html, /Download guide/); assert.match(html, /COMPULSORY/);
});
