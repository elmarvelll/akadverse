import { it } from "node:test";
import assert from "node:assert/strict";
import { selectSetupSession } from "../academic-session";

const pending = { id: "pending", isCurrent: false, isActive: true, completedAt: null };
const active = { id: "active", isCurrent: true, isActive: true, completedAt: null };
it("selects the pending fallback before readiness is evaluated", () => {
  assert.equal(selectSetupSession([pending]), pending);
  assert.equal(selectSetupSession([]), null);
});
it("prefers the active session while respecting explicit selections", () => {
  assert.equal(selectSetupSession([pending, active]), active);
  assert.equal(selectSetupSession([pending, active], "pending"), pending);
  assert.equal(selectSetupSession([pending, active], "missing"), null);
});
it("allows explicitly selected history but does not select completed sessions by default", () => {
  const completed = { ...active, id: "completed", completedAt: new Date() };
  assert.equal(selectSetupSession([completed]), null);
  assert.equal(selectSetupSession([completed], "completed"), completed);
});
