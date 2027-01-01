import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { readRequestSession, requestSessionValue } from "@/services/institutions/onboarding/request-session";
import { REQUEST_SESSION_MS } from "@/services/institutions/onboarding/config";

it("reads back the request ID from a value it signed", () => {
  assert.equal(readRequestSession(requestSessionValue("req_123")), "req_123");
});

it("refuses an expired value", () => {
  const issued = Date.now() - REQUEST_SESSION_MS - 1000;
  assert.equal(readRequestSession(requestSessionValue("req_123", issued)), null);
});

it("refuses a value whose request ID or expiry was edited", () => {
  const [, expires, signature] = requestSessionValue("req_123").split(".");
  assert.equal(readRequestSession(`req_456.${expires}.${signature}`), null);
  assert.equal(readRequestSession(`req_123.${Number(expires) + 60_000}.${signature}`), null);
});

it("refuses empty, malformed and oversized values", () => {
  for (const value of [undefined, null, "", "abc", "a.b", "a.b.c.d", "x".repeat(301)]) assert.equal(readRequestSession(value), null);
});

it("refuses a value signed with another secret", () => {
  const value = requestSessionValue("req_123");
  const original = process.env.NEXTAUTH_SECRET;
  process.env.NEXTAUTH_SECRET = "another-secret";
  try { assert.equal(readRequestSession(value), null); } finally { process.env.NEXTAUTH_SECRET = original; }
});
