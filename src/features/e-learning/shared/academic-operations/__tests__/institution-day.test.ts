import { it } from "node:test";
import assert from "node:assert/strict";
import { institutionDay } from "../institution-day";
it("uses the university's local date and weekday at midnight boundaries", () => {
  const now = new Date("2027-01-01T23:30:00Z");
  assert.equal(institutionDay(now, "Africa/Lagos").isoDate, "2027-01-02");
  assert.equal(institutionDay(now, "Africa/Lagos").weekday, "SATURDAY");
  assert.equal(institutionDay(now, "America/Los_Angeles").isoDate, "2027-01-01");
  assert.equal(institutionDay(now, "America/Los_Angeles").weekday, "FRIDAY");
});
it("keeps the correct day through daylight saving changes", () => {
  assert.equal(institutionDay(new Date("2027-03-14T07:30:00Z"), "America/New_York").isoDate, "2027-03-14");
  assert.equal(institutionDay(new Date("2027-03-14T07:30:00Z"), "America/New_York").weekday, "SUNDAY");
});
