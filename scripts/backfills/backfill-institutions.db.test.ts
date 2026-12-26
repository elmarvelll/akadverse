import "../../tests/helpers/env";
import { after, it } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { courseScenario } from "../../tests/helpers/elearning-fixtures";
import { createTestInstitution, removeTestData, testDomain, testTag } from "../../tests/helpers/institution-fixtures";

const tag = testTag();
after(async () => {
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});
it("legacy backfill is dry-run by default, idempotent on reviewed records, and preserves passwords/profiles", async () => {
  const domain = testDomain("stu.legacy-university", tag);
  // The student's academic records belong to the institution the backfill links them to.
  const institution = await createTestInstitution(tag, "Reviewed", { defaultDomain: domain });
  // A legacy student: an account with no membership yet, which is what the backfill links.
  const scenario = await courseScenario({ school: institution, institutionalIdentity: false });
  const id = scenario.studentId;
  await prisma.user.create({ data: { id, firstName: "Synthetic", lastName: "Legacy", email: `${id}@${domain}`, password: "untouched-synthetic-hash", role: "student" } });
  const beforeProfile = await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: id } });
  const directory = mkdtempSync(join(tmpdir(), "akadverse-institution-migration-"));
  const manifest = join(directory, "reviewed.json"); writeFileSync(manifest, JSON.stringify([id]));
  const execute = (apply: boolean) => spawnSync(process.execPath, ["--import", "tsx", "scripts/backfills/backfill-institutions.ts", `--institution-id=${institution.id}`, `--manifest=${manifest}`, ...(apply ? ["--apply", "--confirm-membership-review"] : [])], { cwd: process.cwd(), env: process.env, encoding: "utf8", timeout: 30000 });
  const dryRun = execute(false); assert.equal(dryRun.status, 0, dryRun.stderr);
  assert.equal(await prisma.institutionMembership.count({ where: { userId: id } }), 0);
  for (let i = 0; i < 2; i++) { const result = execute(true); assert.equal(result.status, 0, result.stderr); }
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: id } });
  assert.equal(member.institutionId, institution.id);
  assert.equal(await prisma.institutionMembership.count({ where: { userId: id } }), 1);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id } })).password, "untouched-synthetic-hash");
  assert.deepEqual(await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: id } }), beforeProfile);
  assert.equal((await prisma.institution.findUniqueOrThrow({ where: { id: institution.id } })).elearningEnabled, false);
});
