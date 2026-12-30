import { it } from "node:test";
import assert from "node:assert/strict";
import { snapshotStreamResponse, type NotificationSnapshot } from "../snapshot-stream";
import { publish, subscribe } from "../sse-broadcaster";

const snapshot = (id: string, unreadCount = 1): NotificationSnapshot => ({
  notifications: [{ id, scope: "ELEARNING", type: "DAPU_APPLICATION_REVIEW", title: "Review", message: "Review application", read: unreadCount === 0, link: null, orderId: null, businessId: null, createdAt: "2026-01-01T00:00:00.000Z" }], unreadCount,
});
const event = async (reader: ReadableStreamDefaultReader<Uint8Array>) => {
  const next = await reader.read();
  assert.equal(next.done, false);
  return new TextDecoder().decode(next.value);
};
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

it("recovers persisted notifications without an in-process broadcast and synchronizes reads", async () => {
  let current = snapshot("offline");
  const response = snapshotStreamResponse(new Request("https://test/stream"), { userId: "offline-user", load: async () => current, pollMs: 10 });
  const reader = response.body!.getReader();
  try {
    assert.match(await event(reader), /offline/);
    current = snapshot("other-instance");
    assert.match(await event(reader), /other-instance/);
    current = snapshot("other-instance", 0);
    assert.match(await event(reader), /"unreadCount":0/);
  } finally { await reader.cancel(); }
});

it("coalesces broadcasts and never trusts their payload or recipient context", async () => {
  let reads = 0;
  const response = snapshotStreamResponse(new Request("https://test/stream"), { userId: "coalesce", load: async () => { reads++; return snapshot("safe"); } });
  const reader = response.body!.getReader();
  try {
    await event(reader);
    for (let i = 0; i < 20; i++) publish("coalesce", { id: "untrusted", scope: "ADMIN" });
    publish("other-user", {});
    await delay(300);
    assert.equal(reads, 2);
  } finally { await reader.cancel(); }
});

it("does not overlap database polls or publish after cancellation", async () => {
  let resolve!: (value: NotificationSnapshot) => void;
  let reads = 0;
  const response = snapshotStreamResponse(new Request("https://test/stream"), { userId: "slow", pollMs: 5, load: () => { reads++; return new Promise(done => { resolve = done; }); } });
  const reader = response.body!.getReader();
  await delay(25);
  assert.equal(reads, 1);
  await reader.cancel();
  resolve(snapshot("late"));
  publish("slow", {});
  await delay(30);
  assert.equal(reads, 1);
});

it("cleans timers on abort and refuses delivery after permission revocation", async () => {
  let permitted = true;
  let reads = 0;
  const abort = new AbortController();
  const response = snapshotStreamResponse(new Request("https://test/stream", { signal: abort.signal }), { userId: "revoked", pollMs: 10, authorize: async () => permitted, load: async () => { reads++; return snapshot("own"); } });
  const reader = response.body!.getReader();
  await event(reader);
  permitted = false;
  assert.match(await event(reader), /event: unauthorized/);
  assert.equal((await reader.read()).done, true);
  assert.equal(reads, 1);
  abort.abort();
});

it("recovers from database errors and terminates at the configured server lifetime", async () => {
  let reads = 0;
  const response = snapshotStreamResponse(new Request("https://test/stream"), { userId: "retry", pollMs: 10, lifetimeMs: 60, load: async () => { if (!reads++) throw Error("database unavailable"); return snapshot("recovered"); } });
  const reader = response.body!.getReader();
  assert.match(await event(reader), /event: sync-error/);
  assert.match(await event(reader), /recovered/);
  assert.equal((await reader.read()).done, true);
});

it("a broken subscriber cannot fail persistence or another subscriber", () => {
  const bad = subscribe("broken", { send: () => { throw Error("disconnected"); } });
  let delivered = 0;
  const good = subscribe("broken", { send: () => { delivered++; } });
  try { publish("broken", {}); publish("broken", {}); assert.equal(delivered, 2); }
  finally { bad(); good(); }
});

it("preserves legacy notification events without replaying the same ID on read changes", async () => {
  let current = snapshot("first");
  const response = snapshotStreamResponse(new Request("https://test/stream"), { userId: "legacy", load: async () => current, pollMs: 10, legacyNotifications: true });
  const reader = response.body!.getReader();
  try {
    assert.match(await event(reader), /event: snapshot/);
    assert.match(await event(reader), /event: notification/);
    current = snapshot("first", 0);
    assert.match(await event(reader), /event: snapshot/);
    current = snapshot("next");
    assert.match(await event(reader), /event: snapshot/);
    assert.match(await event(reader), /event: notification/);
  } finally { await reader.cancel(); }
});
