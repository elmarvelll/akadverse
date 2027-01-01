import { it } from "node:test";
import assert from "node:assert/strict";
import { runtimeDatabaseUrl } from "../runtime-url";
import { elearningRuntimeUrl } from "../elearning-url";

it("preserves transaction-pool deployment defaults and explicit connection limits", () => {
  const url = new URL(elearningRuntimeUrl("postgresql://test:test@aws-1-eu-central-1.pooler.supabase.com:5432/postgres")!);
  assert.equal(url.port, "6543");
  assert.equal(url.searchParams.get("pgbouncer"), "true");
  assert.equal(url.searchParams.get("connection_limit"), "2");
  assert.equal(new URL(elearningRuntimeUrl(url.toString(), { mode: undefined })!).port, "6543");
  url.searchParams.set("connection_limit", "6");
  assert.equal(new URL(elearningRuntimeUrl(url.toString())!).searchParams.get("connection_limit"), "6");
});
it("uses compatible prepared statements on explicitly selected session pools", () => {
  const result = new URL(elearningRuntimeUrl("postgresql://test:test@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true", { mode: "session", connectionLimit: 4 })!);
  assert.equal(result.port, "5432");
  assert.equal(result.searchParams.has("pgbouncer"), false);
  assert.equal(result.searchParams.get("connection_limit"), "4");
});
it("does not redirect local or unrelated database endpoints", () => {
  const input = "postgresql://test:test@127.0.0.1:5433/akadverse_test";
  assert.equal(runtimeDatabaseUrl(input, { mode: "session" }), input);
  assert.equal(elearningRuntimeUrl(input), input);
  assert.equal(runtimeDatabaseUrl(undefined), undefined);
});
