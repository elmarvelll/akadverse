import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { departmentHodPage } from "../hod-directory.service";
import { listDepartmentMerges } from "../../academic-structure/department-merge.service";
import type { AcademicContext } from "../../tenancy/context";

it("starts the requested directory page with its count and safely clamps out-of-range pages", async () => {
  const skips: number[] = [];
  const scope = { institutionId: "school", role: "dapu", db: {
    department: {
      count: async () => { await Promise.resolve(); assert.equal(skips.length, 1); return 6; },
      findMany: async ({ skip }: { skip: number }) => { skips.push(skip); return []; },
    },
  } } as unknown as AcademicContext;
  const result = await departmentHodPage(scope, "", 4);
  assert.deepEqual(skips, [15, 5]);
  assert.equal(result.page, 2);
  assert.equal(result.pages, 2);
});
it("does not query appointments or adviser responsibilities when no merges need candidates", async () => {
  let where: unknown;
  const scope = { institutionId: "school", db: {
    departmentMerge: { findMany: async (args: { where: unknown }) => { where = args.where; return []; } },
  } } as unknown as AcademicContext;
  assert.deepEqual(await listDepartmentMerges(scope, { waitingOnly: true }), []);
  assert.deepEqual(where, { status: "WAITING_FOR_HOD" });
});
