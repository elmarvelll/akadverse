// src/services/e-learning/tenancy/__tests__/context.db.test.ts
//
// requireAcademicContext() (phase 2 step 5): the school comes from the signed-in user's verified membership, the
// client it returns sees only that school, and anything less than a current, verified membership of a ready,
// active school is refused, never shown everything.

import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { createTestInstitution, removeTestData, testDomain, testTag } from "@tests/helpers/institution-fixtures";

const tag = testTag();
let schoolA: { id: string };
let a: Awaited<ReturnType<typeof courseScenario>>;
let b: Awaited<ReturnType<typeof courseScenario>>;
let dapu: { id: string; email: string; role: string };

before(async () => {
  schoolA = await createTestInstitution(tag, "context-a", { elearningEnabled: true });
  const schoolB = await createTestInstitution(tag, "context-b", { elearningEnabled: true });
  a = await courseScenario({ school: schoolA });
  b = await courseScenario({ school: schoolB });
  await elearningDb.academicWorkspace.update({ where: { institutionId: schoolA.id }, data: { isReady: true } });
  const email = `dapu-${tag}@${testDomain("university-context-a", tag)}`;
  const user = await prisma.user.create({ data: { firstName: "Synthetic", lastName: "Dapu", email, password: "unused", role: "dapu",
    institutionMembership: { create: { institutionId: schoolA.id, requestedRole: "dapu", emailVerifiedAt: new Date() } } } });
  dapu = { id: user.id, email, role: "dapu" };
});
after(async () => {
  signInAs(null);
  await removeTestData(tag);
});

it("gives a signed-in member their own school and a client that sees only it", async () => {
  signInAs(dapu);
  const ctx = await requireAcademicContext(["dapu"]);
  assert.equal(ctx.institutionId, schoolA.id);
  assert.equal(ctx.role, "dapu");
  assert.ok(await ctx.db.course.findUnique({ where: { id: a.course.id } }));
  assert.equal(await ctx.db.course.findUnique({ where: { id: b.course.id } }), null);
});

it("refuses no session, another role, and a role changed since sign-in", async () => {
  signInAs(null);
  await assert.rejects(requireAcademicContext(), { status: 401 });
  signInAs(dapu);
  await assert.rejects(requireAcademicContext(["hod"]), { status: 403 });
  signInAs({ ...dapu, role: "hod" });
  await assert.rejects(requireAcademicContext(), { status: 403 });
  signInAs({ ...dapu, role: "super_admin" });
  await assert.rejects(requireAcademicContext(), { status: 403 });
});

it("refuses an unverified or inactive membership, a suspended school and a workspace that isn't ready", async () => {
  signInAs(dapu);
  const changes: [() => Promise<unknown>, () => Promise<unknown>][] = [
    [() => prisma.institutionMembership.update({ where: { userId: dapu.id }, data: { emailVerifiedAt: null } }), () => prisma.institutionMembership.update({ where: { userId: dapu.id }, data: { emailVerifiedAt: new Date() } })],
    [() => prisma.institutionMembership.update({ where: { userId: dapu.id }, data: { isActive: false } }), () => prisma.institutionMembership.update({ where: { userId: dapu.id }, data: { isActive: true } })],
    [() => prisma.institution.update({ where: { id: schoolA.id }, data: { isActive: false } }), () => prisma.institution.update({ where: { id: schoolA.id }, data: { isActive: true } })],
    [() => elearningDb.academicWorkspace.update({ where: { institutionId: schoolA.id }, data: { isReady: false } }), () => elearningDb.academicWorkspace.update({ where: { institutionId: schoolA.id }, data: { isReady: true } })],
  ];
  for (const [change, restore] of changes) {
    await change();
    await assert.rejects(requireAcademicContext(), { status: 403 });
    await restore();
  }
  assert.equal((await requireAcademicContext()).institutionId, schoolA.id);
});
