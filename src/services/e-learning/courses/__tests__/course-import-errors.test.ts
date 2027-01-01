import { it } from "node:test";
import assert from "node:assert/strict";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { confirmCourseImport } from "../course-import.service";
import { COURSE_IMPORT_HEADERS } from "../course-import-template";

it("returns an actionable retry message when the import transaction has expired", async () => {
  const scope = { institutionId: "school", userId: "dapu", role: "dapu" as const, db: { $transaction: async () => { throw Object.assign(new Error("Private transaction details"), { code: "P2028" }); } } as unknown as AcademicScope["db"] };
  const file = new File([`${COURSE_IMPORT_HEADERS.join(",")}\nTEST 101,Test course,0,,,\n`], "courses.csv");
  await assert.rejects(confirmCourseImport(scope, file, true), error => {
    assert.equal((error as { status: number }).status, 503);
    assert.match((error as Error).message, /Preview the file again/);
    assert.doesNotMatch((error as Error).message, /Private transaction/);
    return true;
  });
});
