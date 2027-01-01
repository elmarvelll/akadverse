import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { getAcademicPolicies, saveAcademicPolicies, validateAcademicPolicies } from "../policies.service";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

const valid = { minimumCreditUnits: 15, maximumCreditUnits: 24, minimumAttendancePercentage: 75.5 };
it("accepts configured values and attendance boundaries without inventing default values", () => {
  assert.doesNotThrow(() => validateAcademicPolicies(valid));
  assert.doesNotThrow(() => validateAcademicPolicies({ minimumCreditUnits: 0, maximumCreditUnits: 1, minimumAttendancePercentage: 0 }));
  assert.doesNotThrow(() => validateAcademicPolicies({ ...valid, minimumAttendancePercentage: 100 }));
});
it("rejects invalid, inverted, fractional-credit and out-of-range policies", () => {
  for (const values of [
    { ...valid, minimumCreditUnits: -1 }, { ...valid, maximumCreditUnits: 0 }, { ...valid, minimumCreditUnits: 25 },
    { ...valid, minimumCreditUnits: 1.5 }, { ...valid, maximumCreditUnits: Infinity },
    { ...valid, minimumAttendancePercentage: NaN }, { ...valid, minimumAttendancePercentage: -1 },
    { ...valid, minimumAttendancePercentage: 101 }, { ...valid, minimumAttendancePercentage: 75.555 },
  ]) assert.throws(() => validateAcademicPolicies(values), error => (error as { status: number }).status === 400);
});
it("reads and saves only the caller's institution, records the actor and never mutates AcademicRule", async () => {
  const calls: unknown[] = [];
  const scope = { institutionId: "school-a", userId: "dapu-a", db: { academicPolicy: {
    findUnique: async (args: unknown) => { calls.push(args); return null; },
    upsert: async (args: unknown) => { calls.push(args); return args; },
  } } } as unknown as AcademicScope & { userId: string };
  assert.equal(await getAcademicPolicies(scope), null);
  await saveAcademicPolicies(scope, valid);
  assert.deepEqual(calls, [
    { where: { institutionId: "school-a" } },
    { where: { institutionId: "school-a" }, create: { ...valid, updatedByUserId: "dapu-a" }, update: { ...valid, updatedByUserId: "dapu-a" } },
  ]);
  await assert.rejects(saveAcademicPolicies(scope, { ...valid, minimumCreditUnits: 50 }));
  assert.equal(calls.length, 2);
});
