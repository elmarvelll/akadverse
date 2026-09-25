import test from "node:test";
import assert from "node:assert/strict";

test("repository test runner is configured", () => {
  assert.equal(typeof test, "function");
});
