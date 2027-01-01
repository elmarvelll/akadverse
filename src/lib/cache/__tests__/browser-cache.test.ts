import { it } from "node:test";
import assert from "node:assert/strict";
import { BrowserCache } from "@/lib/cache/browser-cache";

it("reuses entries per key and refreshes at the exact TTL boundary", async () => {
  let now = 0, calls = 0;
  const cache = new BrowserCache<number>(1800000, () => now);
  const load = async () => ++calls;
  assert.equal(await cache.load("a", load), 1);
  now = 1799999; assert.equal(await cache.load("a", load), 1);
  assert.equal(await cache.load("b", load), 2);
  now = 1800000; assert.equal(await cache.load("a", load), 3);
});
it("shares an in-flight request without aborting another consumer", async () => {
  const cache = new BrowserCache<string>(1000); let calls = 0;
  let resolve!: (value: string) => void;
  const load = () => { calls++; return new Promise<string>(r => { resolve = r; }); };
  const a = cache.load("same", load), b = cache.load("same", load);
  assert.equal(a, b); await Promise.resolve(); assert.equal(calls, 1);
  resolve("result"); assert.deepEqual(await Promise.all([a, b]), ["result", "result"]);
});
it("does not retain failed or explicitly uncacheable results", async () => {
  const cache = new BrowserCache<number>(1000); let calls = 0;
  await assert.rejects(cache.load("a", async () => { throw Error("offline"); }));
  assert.equal(await cache.load("a", async () => ++calls), 1);
  for (let n = 0; n < 2; n++) await cache.load("unowned", async () => ++calls, () => false);
  assert.equal(calls, 3); assert.equal(cache.peek("unowned"), undefined);
});
it("cannot be repopulated by an old response after invalidation", async () => {
  const cache = new BrowserCache<string>(1000); let resolve!: (value: string) => void;
  const old = cache.load("a", () => new Promise<string>(r => { resolve = r; }));
  await Promise.resolve(); cache.clear("a");
  await cache.load("a", async () => "fresh");
  resolve("old"); assert.equal(await old, "old"); assert.equal(cache.peek("a"), "fresh");
});
it("bounds stored entries and invalidates only the selected institution", async () => {
  const cache = new BrowserCache<string>(1000, () => 0, 2);
  for (const key of ["a", "b", "c"]) await cache.load(key, async () => key);
  assert.equal(cache.peek("a"), undefined); cache.clear("b");
  assert.equal(cache.peek("b"), undefined); assert.equal(cache.peek("c"), "c");
});
