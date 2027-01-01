import { it, mock } from "node:test";
import assert from "node:assert/strict";
const context = { session: { id: "current-session" }, semester: { id: "current-semester", name: "Semester", startDate: new Date("2030-01-01"), endDate: new Date("2030-06-30") } };
const calls: unknown[] = [];
const nameOptions: boolean[] = [];
// The owner's school comes from their verified membership (phase 2 step 16); its client reads the timetable.
const school = { institutionId: "owner-school", db: { timetableEntry: { async findMany(input: unknown) {
  calls.push(input); return [{ id: "published-entry", courseId: "registered-course", dayOfWeek: "TUESDAY", startTime: "00:30", endTime: "01:30", venue: "Lecture hall" }];
} } } };
mock.module("@/services/e-learning/tenancy/context", { namedExports: { academicScopeForUser: async (userId: string) => userId === "authenticated-user" ? school : null } });
mock.module("@/services/e-learning/shared/academic-calendar", { namedExports: { getCurrentAcademicContext: async () => context } });
mock.module("@/services/e-learning/courses/registered-courses.service", { namedExports: { getRegisteredCourses: async (scope: unknown, ownerId: string, _context: unknown, options: { includeLecturerNames: boolean }) => {
  nameOptions.push(options.includeLecturerNames);
  assert.equal(scope, school); assert.equal(ownerId, "authenticated-user"); return [{ id: "registered-course", code: "CSC", title: "Computing", lecturerName: "Assigned lecturer" }];
} } });
it("uses approved registered-course scope, converts campus dates and reuses one request-local timetable read", async () => {
  const { officialClasses } = await import("@/services/productivity-layer/academics"); const cache = {};
  const mondayInNewYork = await officialClasses("authenticated-user", "2030-01-14", "America/New_York", cache);
  assert.equal(mondayInNewYork.length, 1); assert.equal(mondayInNewYork[0].slot.start, "18:30");
  assert.equal(mondayInNewYork[0].slot.date, "2030-01-14"); assert.equal(mondayInNewYork[0].sourceId, "published-entry:2030-01-15");
  await officialClasses("authenticated-user", "2030-01-15", "America/New_York", cache); assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], { where: { courseId: { in: ["registered-course"] }, academicSessionId: "current-session", semesterId: "current-semester", isApproved: true } });
});


it("separates conflict-only timetable reads from display reads without dropping class conflicts", async () => {
  const { officialClasses } = await import("@/services/productivity-layer/academics");
  const cache = {};
  const conflictRows = await officialClasses("authenticated-user", "2030-01-15", "Africa/Lagos", cache, { includeLecturerNames: false });
  assert.equal(nameOptions.at(-1), false);
  assert.equal(conflictRows.length, 1);
  assert.equal(conflictRows[0].slot.start, "00:30");
  const count = nameOptions.length;
  await officialClasses("authenticated-user", "2030-01-15", "Africa/Lagos", cache, { includeLecturerNames: false });
  assert.equal(nameOptions.length, count);
  await officialClasses("authenticated-user", "2030-01-15", "Africa/Lagos", cache);
  assert.equal(nameOptions.at(-1), true);
  assert.equal(nameOptions.length, count + 1);
});

it("shows no official classes to a user without a verified school", async () => {
  const { officialClasses } = await import("@/services/productivity-layer/academics");
  const before = calls.length;
  assert.deepEqual(await officialClasses("user-without-school", "2030-01-15", "Africa/Lagos", {}), []);
  assert.equal(calls.length, before, "no school, no timetable read");
});
