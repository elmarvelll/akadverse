import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CourseManagementTable, { filterManagedCourses, type ManagedCourse } from "../add-course/CourseManagementTable";
import PolicyForm from "../academic-policies/PolicyForm";

const placement = (programme: string, level: number) => ({ level, curriculum: { programme: { id: programme, name: programme, code: programme } } });
const course: ManagedCourse = { id: "course", code: "ABC 101", title: "Example", creditUnits: 3, description: "Description", programmeId: null, programme: null, departmentId: "department", department: { name: "Department" }, isActive: true, references: {}, canDelete: true, curriculumCourses: [placement("programme-a", 100), placement("programme-b", 200)] };
const filters = { search: "", department: "", programme: "", level: "", status: "active" };
it("defaults to active courses and combines programme, level, department and text filters accurately", () => {
  const rows = [course, { ...course, id: "archived", code: "OLD 101", isActive: false }];
  assert.equal(filterManagedCourses(rows, filters).length, 1);
  assert.equal(filterManagedCourses(rows, { ...filters, status: "archived" })[0].id, "archived");
  assert.equal(filterManagedCourses(rows, { ...filters, programme: "programme-a", level: "200" }).length, 0);
  assert.equal(filterManagedCourses(rows, { ...filters, programme: "programme-b", level: "200", department: "department", search: " example " }).length, 1);
  assert.equal(filterManagedCourses(rows, { ...filters, department: "foreign" }).length, 0);
  assert.equal(filterManagedCourses([{ ...course, curriculumCourses: [] }], { ...filters, level: "100" }).length, 0);
});
it("renders working management filters with active status selected and only the three requested policy fields", () => {
  const action = async () => {};
  const html = renderToStaticMarkup(<CourseManagementTable courses={[course]} departments={[]} programmes={[]} editAction={action} statusAction={action} deleteAction={action} />);
  assert.match(html, /Active courses shown by default/);
  assert.match(html, /Manage ABC 101/);
  assert.match(html, /Programme/); assert.match(html, /Level/);
  const policy = renderToStaticMarkup(<PolicyForm action={action} values={null} />);
  for (const name of ["minimumCreditUnits", "maximumCreditUnits", "minimumAttendancePercentage"]) assert.ok(policy.includes(`name="${name}"`));
  assert.match(policy, /Save academic policies/);
  assert.doesNotMatch(policy, /value="75"|value="15"|value="24"/);
});

it("finds unallocated catalogue courses by owning programme without inventing levels or mixing allocations", () => {
  const owned = { ...course, programmeId: "owner", programme: { id: "owner", code: "OWN", name: "Owning programme" }, curriculumCourses: [] };
  assert.equal(filterManagedCourses([owned], { ...filters, programme: "owner" }).length, 1);
  assert.equal(filterManagedCourses([owned], { ...filters, programme: "owner", level: "100" }).length, 0);
  assert.equal(filterManagedCourses([{ ...owned, curriculumCourses: [placement("other", 100)] }], { ...filters, programme: "owner", level: "100" }).length, 0);
  assert.equal(filterManagedCourses([{ ...owned, curriculumCourses: [placement("other", 100)] }], { ...filters, programme: "other", level: "100" }).length, 1);
});
