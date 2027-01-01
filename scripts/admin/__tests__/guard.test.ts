import { it } from "node:test";
import assert from "node:assert/strict";
import { confirmDatabaseHost, databaseHost, isLocalHost, readFlag } from "../guard";

const url = (host: string) => `postgresql://user:secret@${host}:5432/akadverse`;
const remote = "db.example-project.supabase.co";
// Records each question and answers with the given text.
const answering = (answer: string) => { const asked: string[] = []; return { asked, ask: async (q: string) => { asked.push(q); return answer; } }; };

it("needs no confirmation for databases on this machine", async () => {
  for (const host of ["localhost", "127.0.0.1", "[::1]", "host.docker.internal"]) {
    assert.ok(isLocalHost(databaseHost(url(host))), host);
    const { asked, ask } = answering("");
    await confirmDatabaseHost(databaseHost(url(host)), ask, false);
    assert.equal(asked.length, 0);
  }
});

it("shows any other host and goes on only when exactly that host is typed", async () => {
  const typed = answering(` ${remote}\n`);
  await confirmDatabaseHost(remote, typed.ask, true);
  assert.match(typed.asked[0], /db\.example-project\.supabase\.co[\s\S]*Type the host to confirm/);
  for (const wrong of ["", "yes", "example-project.supabase.co", "localhost", remote.toUpperCase()]) {
    await assert.rejects(confirmDatabaseHost(remote, answering(wrong).ask, true), /doesn't match[\s\S]*Nothing was changed/, wrong);
  }
});

it("refuses another host when nobody can type the confirmation", async () => {
  const { asked, ask } = answering(remote);
  await assert.rejects(confirmDatabaseHost(remote, ask, false), /not this machine[\s\S]*Run this in a terminal/);
  assert.equal(asked.length, 0);
});

it("refuses a missing or broken DATABASE_URL, and never echoes its credentials", () => {
  assert.throws(() => databaseHost(undefined), /DATABASE_URL is not set/);
  assert.throws(() => databaseHost("not a url"), /not a valid/);
  assert.equal(databaseHost(url("remote.example")), "remote.example");
  try { databaseHost("postgresql://user:secret@"); } catch (error) { assert.doesNotMatch(String(error), /secret/); }
});

it("reads --name value and --name=value", () => {
  assert.equal(readFlag(["--email", "a@b.org"], "email"), "a@b.org");
  assert.equal(readFlag(["--email=a@b.org"], "email"), "a@b.org");
  assert.equal(readFlag(["--apply"], "email"), undefined);
});
