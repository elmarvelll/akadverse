// `npm run elearning:ownership -- --ready=<id>` / `--not-ready=<id>` (phase 2 step 4): a school's E-Learning
// workspace opens only when every academic record has its school, and only for an approved, active school.
import "@tests/helpers/env";
import { after, it } from "node:test";
import assert from "node:assert/strict";
import { elearningBaseClient as elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { createTestInstitution, removeTestData, testTag } from "@tests/helpers/institution-fixtures";
import { setWorkspaceReady } from "../services/e-learning/ownership-db";

const tag = testTag();
after(async () => {
  await removeTestData(tag);
  await Promise.all([elearningDb.$disconnect(), prisma.$disconnect()]);
});

const isReady = async (institutionId: string) => (await elearningDb.academicWorkspace.findUniqueOrThrow({ where: { institutionId } })).isReady;

it("opens a workspace once every academic record has a school, and closes it again", async () => {
  const school = await createTestInstitution(tag, "ready");
  await courseScenario({ school });
  assert.deepEqual(await setWorkspaceReady(school.id, true), { changed: true });
  assert.equal(await isReady(school.id), true);
  assert.deepEqual(await setWorkspaceReady(school.id, true), { changed: false });
  assert.deepEqual(await setWorkspaceReady(school.id, false), { changed: true });
  assert.equal(await isReady(school.id), false);
});

it("refuses to open the workspace of a school that isn't approved and active", async () => {
  const school = await createTestInstitution(tag, "suspended");
  await courseScenario({ school });
  await prisma.institution.update({ where: { id: school.id }, data: { isActive: false } });
  await assert.rejects(setWorkspaceReady(school.id, true), /approved and active/);
  assert.equal(await isReady(school.id), false);
});
