import "@tests/helpers/env";
import { before, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { ServiceError } from "@/lib/service-error";

let denied = false, profile = true, broken = false, generated = 0;
mock.module("@/services/e-learning/shared/auth", { namedExports: {
  requireElearningRole: async (roles: string[]) => { assert.deepEqual(roles, ["dapu"]); if (denied) throw new ServiceError(403, "DAPU required."); return { user: { id: "dapu-a" } }; },
  requireDapuProfile: async () => { if (!profile) throw new ServiceError(403, "No DAPU profile."); },
} });
mock.module("@/services/e-learning/courses/course-import-file", { namedExports: {
  courseImportWorkbook: async () => { generated++; if (broken) throw new Error("Private failure"); return new Uint8Array([80, 75, 3, 4]); },
} });
let GET: typeof import("../route").GET;
before(async () => { GET = (await import("../route")).GET; });
beforeEach(() => { denied = false; profile = true; broken = false; generated = 0; });

test("downloads an Excel attachment without caching", async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("content-type"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  assert.equal(response.headers.get("content-disposition"), 'attachment; filename="institution-courses.xlsx"');
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [80, 75, 3, 4]);
});
test("requires DAPU authorization and a profile before generating the template", async () => {
  denied = true; assert.equal((await GET()).status, 403); assert.equal(generated, 0);
  denied = false; profile = false; assert.equal((await GET()).status, 403); assert.equal(generated, 0);
});
test("returns a safe retryable failure", async () => {
  broken = true; const log = mock.method(console, "error", () => {});
  try {
    const response = await GET(); assert.equal(response.status, 500);
    assert.equal((await response.json()).error, "The Excel template could not be downloaded. Try again.");
  } finally { log.mock.restore(); }
});
