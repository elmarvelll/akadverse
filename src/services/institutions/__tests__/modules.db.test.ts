import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { workspaceModules } from "@/services/institutions/modules";
import { registrationInstitution } from "@/services/institutions/access";
import { requireProductivityActor } from "@/services/productivity-layer/auth";
import { stageAcceptsRole } from "@/services/institutions/policy";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";

// Module switches and university stages (roles plan, phase 3). Fake schools and accounts only, removed afterwards.
const tag = testTag();
let schoolId: string, memberId: string, loneStudentId: string;
before(async () => {
  schoolId = (await createTestInstitution(tag, "modules", { elearningEnabled: true })).id;
  memberId = (await prisma.user.create({ data: { email: `member-${tag}@example.test`, firstName: "Member", lastName: "Student", password: "unusable", role: "student",
    institutionMembership: { create: { institutionId: schoolId, requestedRole: "student", emailVerifiedAt: new Date() } } } })).id;
  loneStudentId = (await prisma.user.create({ data: { email: `lone-${tag}@example.test`, firstName: "Lone", lastName: "Student", password: "unusable", role: "student" } })).id;
});
after(async () => {
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});
const setSchool = (data: Parameters<typeof prisma.institution.update>[0]["data"]) => prisma.institution.update({ where: { id: schoolId }, data });

it("new columns default to how schools worked before: LIVE, Productivity on, Marketplace off", async () => {
  const school = await prisma.institution.findUniqueOrThrow({ where: { id: schoolId } });
  assert.equal(school.stage, "LIVE");
  assert.equal(school.productivityEnabled, true);
  assert.equal(school.marketplaceEnabled, false);
});

it("cards follow the switches: off hides, E-Learning before LIVE shows 'setting up'", async () => {
  await setSchool({ productivityEnabled: true, marketplaceEnabled: true, elearningEnabled: true, stage: "LIVE" });
  assert.deepEqual(await workspaceModules(memberId), { productivity: "ready", marketplace: "ready", elearning: "ready" });
  await setSchool({ productivityEnabled: false, marketplaceEnabled: false });
  assert.deepEqual(await workspaceModules(memberId), { productivity: "off", marketplace: "off", elearning: "ready" });
  await setSchool({ stage: "STAFF_OPEN" });
  assert.equal((await workspaceModules(memberId)).elearning, "setting-up");
  await setSchool({ elearningEnabled: false });
  assert.equal((await workspaceModules(memberId)).elearning, "off");
  await setSchool({ elearningEnabled: true, stage: "LIVE", isActive: false });
  assert.equal((await workspaceModules(memberId)).elearning, "off");
  await setSchool({ isActive: true, productivityEnabled: true, marketplaceEnabled: false });
});

it("students with no university keep Productivity and Marketplace, but have no E-Learning", async () => {
  assert.deepEqual(await workspaceModules(loneStudentId), { productivity: "ready", marketplace: "ready", elearning: "off" });
  assert.equal((await requireProductivityActor(loneStudentId)).id, loneStudentId);
});

it("the server refuses Productivity when the student's university switched it off", async () => {
  await setSchool({ productivityEnabled: false });
  try {
    await assert.rejects(requireProductivityActor(memberId), /isn't available for your university/);
  } finally {
    await setSchool({ productivityEnabled: true });
  }
  const actor = await requireProductivityActor(memberId);
  assert.equal(actor.id, memberId);
  assert.ok(!("institutionMembership" in actor), "the membership isn't passed on to Productivity");
});

it("sign-up stages: SETUP accepts nobody, STAFF_OPEN accepts staff only, LIVE accepts everyone", async () => {
  assert.equal(stageAcceptsRole("SETUP", "faculty"), false);
  assert.equal(stageAcceptsRole("STAFF_OPEN", "faculty"), true);
  assert.equal(stageAcceptsRole("STAFF_OPEN", "student"), false);
  assert.equal(stageAcceptsRole("LIVE", "student"), true);
  assert.equal(stageAcceptsRole(null, "student"), false);

  try {
    await setSchool({ stage: "SETUP" });
    await assert.rejects(registrationInstitution(schoolId, "student"), /still setting up/);
    await assert.rejects(registrationInstitution(schoolId, "faculty"), /still setting up/);
    await setSchool({ stage: "STAFF_OPEN" });
    await assert.rejects(registrationInstitution(schoolId, "student"), /Student sign-up opens/);
    assert.equal((await registrationInstitution(schoolId, "faculty")).institution.id, schoolId);
    for (const role of ["dapu", "hod"]) await assert.rejects(registrationInstitution(schoolId, role as "faculty"), /given to lecturers by their university/);
    await setSchool({ stage: "LIVE" });
    assert.equal((await registrationInstitution(schoolId, "student")).institution.id, schoolId);
  } finally {
    await setSchool({ stage: "LIVE" });
  }
});
