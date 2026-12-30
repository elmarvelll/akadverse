import { it } from "node:test";
import assert from "node:assert/strict";
import { newCourseValues } from "../course-structure.service";

it("accepts whole course units from zero through thirty and rejects invalid values", () => {
  const course = { code: "ZERO 101", title: "Zero-credit course" };
  for (const creditUnits of [0, 1, 30]) assert.equal(newCourseValues({ ...course, creditUnits }).creditUnits, creditUnits);
  for (const creditUnits of [-1, 0.5, 31, NaN, Infinity]) assert.throws(() => newCourseValues({ ...course, creditUnits }), /whole number from 0 to 30/);
});
