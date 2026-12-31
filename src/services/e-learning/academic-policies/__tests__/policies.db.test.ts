import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { elearningDb, elearningBaseClient } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { courseScenario, memberAccount } from "@tests/helpers/elearning-fixtures";
import { getAcademicPolicies, saveAcademicPolicies } from "../policies.service";

const tag = testTag();
let a: { institutionId: string; userId: string; db: ReturnType<typeof scopeAcademicDatabase> };
let b: typeof a;
before(async () => {
  const make = async (label: string) => {
    const school = await createTestInstitution(tag, label);
    const scenario = await courseScenario({ school });
    const userId = await memberAccount(school.id, "dapu");
    return { institutionId: school.id, userId, db: scopeAcademicDatabase(scenario.institutionId) };
  };
  a = await make("policy-a"); b = await make("policy-b");
});
after(async () => { if (a && b) await elearningBaseClient.academicPolicy.deleteMany({ where: { institutionId: { in: [a.institutionId, b.institutionId] } } }); await removeTestData(tag); await elearningDb.$disconnect(); });

it("persists and updates exactly one policy record per institution while keeping other institutions isolated", async () => {
  assert.equal(await getAcademicPolicies(a), null);
  const first = await saveAcademicPolicies(a, { minimumCreditUnits: 15, maximumCreditUnits: 24, minimumAttendancePercentage: 75 });
  const other = await saveAcademicPolicies(b, { minimumCreditUnits: 12, maximumCreditUnits: 30, minimumAttendancePercentage: 80.5 });
  const updated = await saveAcademicPolicies(a, { minimumCreditUnits: 16, maximumCreditUnits: 25, minimumAttendancePercentage: 76.25 });
  assert.equal(updated.id, first.id); assert.notEqual(other.id, first.id);
  assert.equal((await getAcademicPolicies(a))!.minimumAttendancePercentage.toNumber(), 76.25);
  assert.equal((await getAcademicPolicies(b))!.maximumCreditUnits, 30);
  assert.equal(await a.db.academicPolicy.count(), 1);
  await assert.rejects(a.db.academicPolicy.findUnique({ where: { institutionId: b.institutionId } }), error => (error as { status: number }).status === 404);
});

it("rejects invalid ranges at service and database levels without changing saved policies", async () => {
  const before = await getAcademicPolicies(a);
  await assert.rejects(saveAcademicPolicies(a, { minimumCreditUnits: 30, maximumCreditUnits: 24, minimumAttendancePercentage: 75 }), /cannot exceed/);
  await assert.rejects(elearningBaseClient.$executeRaw`UPDATE "AcademicPolicy" SET "minimumCreditUnits" = 99 WHERE "institutionId" = ${a.institutionId}`);
  await assert.rejects(elearningBaseClient.$executeRaw`UPDATE "AcademicPolicy" SET "minimumAttendancePercentage" = 101 WHERE "institutionId" = ${a.institutionId}`);
  const after = await getAcademicPolicies(a);
  assert.equal(after!.minimumCreditUnits, before!.minimumCreditUnits);
  assert.equal(after!.minimumAttendancePercentage.toString(), before!.minimumAttendancePercentage.toString());
});

it("does not create or modify existing programme/level/semester AcademicRule records", async () => {
  const before = await a.db.academicRule.findMany();
  await saveAcademicPolicies(a, { minimumCreditUnits: 15, maximumCreditUnits: 24, minimumAttendancePercentage: 75 });
  assert.deepEqual(await a.db.academicRule.findMany(), before);
});
