import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { scopeAcademicQuery } from "@/services/e-learning/tenancy/query-scope";
import { parseOwnershipManifest } from "../../../../../scripts/backfills/services/e-learning/backfill.service";

it("binds authoritative ownership outside OR/NOT clauses and refuses explicit tenant overrides", () => {
  const query = scopeAcademicQuery("Course", "findMany", { where: { OR: [{ id: "foreign" }, {}], NOT: { id: "missing" } } }, "tenant-a");
  assert.equal((query.where as { institutionId: string }).institutionId, "tenant-a");
  assert.throws(() => scopeAcademicQuery("Course", "findMany", { where: { institutionId: "tenant-b" } }, "tenant-a"));
  assert.throws(() => scopeAcademicQuery("Course", "update", { where: { id: "x" }, data: { institutionId: { set: "tenant-b" } } }, "tenant-a"));
});
it("scopes nested creation, connections, updates and filtered relation counts", () => {
  const query = scopeAcademicQuery("College", "create", { data: { name: "Test", code: "TEST", departments: { create: [{ name: "Test", code: "D" }] } }, include: { departments: true, _count: true } }, "tenant-a");
  const data = query.data as { institutionId: string; departments: { create: { institutionId: string }[] } };
  assert.equal(data.institutionId, "tenant-a"); assert.equal(data.departments.create[0].institutionId, "tenant-a");
  const include = query.include as { departments: { where: { institutionId: string } }; _count: { select: { departments: { where: { institutionId: string } } } } };
  assert.equal(include.departments.where.institutionId, "tenant-a"); assert.equal(include._count.select.departments.where.institutionId, "tenant-a");
  const nested = scopeAcademicQuery("Department", "update", { where: { id: "department" }, data: { courses: { updateMany: { where: { isActive: true }, data: { title: "Updated" } } } } }, "tenant-a");
  assert.match(JSON.stringify(nested), /tenant-a/);
});
it("fails closed for raw SQL, AI relations, unknown models and shared-reference mutations", () => {
  for (const model of [undefined, "AiCallLog", "LearningPlan", "AcademicWorkspace", "Unknown"]) assert.throws(() => scopeAcademicQuery(model, "findMany", {}, "tenant-a"));
  assert.throws(() => scopeAcademicQuery(undefined, "$queryRaw", [], "tenant-a"));
  assert.throws(() => scopeAcademicQuery("CCMASCourse", "create", { data: {} }, "tenant-a"));
  assert.doesNotThrow(() => scopeAcademicQuery("CCMASCourse", "findMany", {}, "tenant-a"));
  assert.throws(() => scopeAcademicQuery("CCMASProgramme", "findMany", { include: { linkedProgrammes: true } }, "tenant-a"));
});
it("validates explicit graph manifests including composite primary keys", () => {
  assert.deepEqual(parseOwnershipManifest({ institutionId: "a", records: { Course: [{ id: "c" }] } }).records.Course, [{ id: "c" }]);
  assert.doesNotThrow(() => parseOwnershipManifest({ institutionId: "a", records: { ClassroomQuestionVote: [{ questionId: "q", studentUserId: "s" }] } }));
  for (const value of [null, {}, { institutionId: "a", records: {} }, { institutionId: "a", records: { Course: [{ id: "x" }, { id: "x" }] } }, { institutionId: "a", records: { Course: [{ id: "x", institutionId: "b" }] } }, { institutionId: "a", records: { AiCallLog: [{ id: "x" }] } }]) assert.throws(() => parseOwnershipManifest(value));
});
