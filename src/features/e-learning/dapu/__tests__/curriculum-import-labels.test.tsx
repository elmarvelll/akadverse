import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AllocationContext from "../curriculum-management/AllocationContext";
import { COURSE_TYPE_OPTIONS, courseTypeInput, courseTypeLabel } from "@/services/e-learning/courses/curriculum-course-types";

it("shows Compulsory for existing Core allocations and offers the new vocabulary", () => {
  assert.equal(courseTypeLabel("CORE"), "Compulsory"); assert.equal(courseTypeLabel("COMPULSORY"), "Compulsory");
  assert.equal(courseTypeInput("CORE"), "COMPULSORY"); assert.equal(courseTypeLabel("ELECTIVE"), "Elective");
  assert.deepEqual(COURSE_TYPE_OPTIONS.map(option => option.label), ["Compulsory", "Elective", "Optional"]);
  const html = renderToStaticMarkup(<AllocationContext programmes={[{ id: "programme", name: "Electrical and Electronics Engineering", code: "EEE", durationYears: 5 }]} semesters={["Autumn"]} initial={{ programmeId: "programme", level: 100, semester: "Autumn", courseType: "CORE" }} />);
  assert.match(html, /Electrical and Electronics Engineering/); assert.match(html, /Compulsory/);
  assert.match(html, /value="COMPULSORY"/); assert.doesNotMatch(html, />CORE</);
});
