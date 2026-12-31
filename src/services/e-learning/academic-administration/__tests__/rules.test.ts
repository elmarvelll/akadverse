import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { calendarDate, sessionInput, validRange, semesterDatesWithinSession } from "../rules";
it("creates generated and custom names without restricting sessions to consecutive years", () => {
  assert.deepEqual(sessionInput({ startYear: "2026", endYear: "2028", name: "  " }), { startYear: 2026, endYear: 2028, name: "2026/2028 Session" });
  assert.equal(sessionInput({ startYear: 2026, endYear: 2027, name: "  Foundation  " }).name, "Foundation");
  for (const years of [["", ""], [2026, 2026], [2026, 2025], [2026.5, 2027], [1800, 2027]]) assert.throws(() => sessionInput({ startYear: years[0], endYear: years[1] }));
});
it("restricts semester dates to the inclusive session years using UTC", () => {
  const session = { startYear: 2026, endYear: 2027 };
  const check = (start: string, end: string) => semesterDatesWithinSession(calendarDate(start), calendarDate(end), session);
  assert.equal(check("2026-01-01", "2027-12-31"), true);
  assert.equal(check("2026-09-01", "2027-01-31"), true);
  assert.equal(check("2024-09-01", "2025-01-31"), false);
  assert.equal(check("2025-12-31", "2026-05-01"), false);
  assert.equal(check("2027-09-01", "2028-01-01"), false);
  assert.equal(check("2027-09-01", "2026-01-01"), false);
  assert.equal(semesterDatesWithinSession(null, calendarDate("2027-01-01"), session), false);
  assert.equal(semesterDatesWithinSession(calendarDate("2026-09-01"), calendarDate("2027-01-01"), { startYear: null, endYear: null }), false);
});
it("uses strict UTC calendar dates and rejects invalid or missing dates", () => {
  assert.equal(calendarDate("2028-02-29").toISOString(), "2028-02-29T00:00:00.000Z");
  for (const date of ["2027-02-29", "2026-04-31", "", "2026-1-01", "2026-09-01T00:00:00Z"]) assert.throws(() => calendarDate(date));
  assert.equal(validRange(null, calendarDate("2026-10-01")), false);
  assert.equal(validRange(calendarDate("2026-10-01"), calendarDate("2026-10-01")), false);
});
