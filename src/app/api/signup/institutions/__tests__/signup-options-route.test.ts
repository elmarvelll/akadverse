import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";

mock.module("next/cache", { namedExports: { unstable_cache: (fn: unknown) => fn } });
let calls = 0;
const approved = Array.from({ length: 53 }, (_, i) => ({ id: `institution-${i}`, name: `Approved ${i}`, country: "Nigeria" }));
mock.module("@/auth", { namedExports: { authOptions: {} } });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { institution: {
  async findMany(input: { where: { isApproved: boolean; isActive: boolean }; skip: number; take: number; select: Record<string, boolean> }) {
    calls++;
    assert.equal(input.where.isApproved, true); assert.equal(input.where.isActive, true);
    assert.deepEqual(input.select, { id: true, name: true, country: true });
    return approved.slice(input.skip, input.skip + input.take);
  },
} } } });
let GET: typeof import("@/app/api/signup/institutions/route").GET;
before(async () => { ({ GET } = await import("@/app/api/signup/institutions/route")); });
it("returns only approved active public choices with a bounded first page", async () => {
  const response = await GET(new Request("https://akadverse.test/api/signup/institutions"));
  assert.equal(response.status, 200); assert.equal(response.headers.get("cache-control"), "no-store");
  const data = await response.json(); assert.equal(data.institutions.length, 50); assert.equal(data.hasMore, true);
});
it("makes approved institutions beyond the first 50 available without a search field", async () => {
  const response = await GET(new Request("https://akadverse.test/api/signup/institutions?page=2"));
  const data = await response.json(); assert.equal(data.institutions.length, 3); assert.equal(data.hasMore, false);
  assert.equal(data.institutions[0].id, "institution-50");
});
it("rejects invalid pages before querying the database", async () => {
  const beforeCalls = calls;
  for (const page of ["0", "-1", "1.5", "1001", "invalid"]) assert.equal((await GET(new Request(`https://akadverse.test/api/signup/institutions?page=${page}`))).status, 400);
  assert.equal(calls, beforeCalls);
});

it("ignores the removed q parameter instead of adding a name filter", async () => {
  const response = await GET(new Request("https://akadverse.test/api/signup/institutions?q=not-a-match"));
  assert.equal((await response.json()).institutions.length, 50);
});
