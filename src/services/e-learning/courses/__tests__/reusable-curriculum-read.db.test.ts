import "@tests/helpers/env";
import { after, it } from "node:test";
import assert from "node:assert/strict";
import { staffSchool } from "@tests/helpers/staff-fixtures";
import { testTag } from "@tests/helpers/institution-fixtures";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { listCurriculumVersions } from "../curriculum-management.service";

after(async () => { await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });

it("loads nullable reusable curricula through the generated client and DAPU catalogue", async () => {
  const school = await staffSchool(testTag(), "ReusableRead");
  const userId = await school.member("dapu", "APPROVED");
  const row = await school.db.curriculum.create({ data: { name: "Reusable institutional curriculum", createdByUserId: userId } });
  // The failing staging query returned whole records, not a scalar projection.
  const [read] = await school.db.curriculum.findMany({ where: { id: row.id }, include: { programme: true, academicSession: true, semester: true } });
  assert.equal(read.programmeId, null);
  assert.equal(read.academicSessionId, null);
  assert.equal(read.semesterId, null);
  assert.equal(read.programme, null);
  const page = await listCurriculumVersions({ institutionId: school.institution.id, db: school.db });
  assert.ok(page.versions.some(curriculum => curriculum.id === row.id));
});
