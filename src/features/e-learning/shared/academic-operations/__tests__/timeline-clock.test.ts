import { it } from "node:test";
import assert from "node:assert/strict";
import { timelineClock } from "../timeline-clock";
const row = { start: "2027-01-01T12:00:00Z", end: "2027-01-01T14:00:00Z", state: "SCHEDULED" };
it("uses absolute timestamps for opening, active, closed and extended deadlines", () => {
  assert.equal(timelineClock(row, Date.parse("2027-01-01T11:00:00Z")).hours, 1);
  assert.equal(timelineClock(row, Date.parse(row.start)).status, "ACTIVE");
  assert.equal(timelineClock(row, Date.parse(row.end)).remaining, 0);
  assert.equal(timelineClock(row, Date.parse(row.end)).actionable, false);
  assert.equal(timelineClock({...row,end:"2027-01-01T16:00:00Z"}, Date.parse("2027-01-01T15:00:00Z")).status,"ACTIVE");
});
it("cancellation, suspension and explicit closure override future dates", () => {
  for(const state of ["CANCELLED","SUSPENDED","CLOSED","DRAFT"]) {
    const clock=timelineClock({...row,state},Date.parse("2027-01-01T13:00:00Z"));
    assert.equal(clock.status,state);assert.equal(clock.actionable,false);assert.equal(clock.remaining,0);
  }
});
