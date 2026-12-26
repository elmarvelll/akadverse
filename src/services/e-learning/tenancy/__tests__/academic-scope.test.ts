import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { assertRawScoped, scopeAcademicQuery } from "@/services/e-learning/tenancy/query-scope";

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
it("fails closed for raw SQL, unknown models and shared-reference mutations, and scopes AI models", () => {
  for (const model of [undefined, "AcademicWorkspace", "Unknown"]) assert.throws(() => scopeAcademicQuery(model, "findMany", {}, "tenant-a"));
  // AI models are part of each school's client since phase 2 step 5.
  for (const model of ["AiCallLog", "LearningPlan"]) assert.deepEqual(scopeAcademicQuery(model, "findMany", {}, "tenant-a").where, { institutionId: "tenant-a" });
  assert.throws(() => scopeAcademicQuery(undefined, "$queryRaw", [], "tenant-a"));
  assert.throws(() => scopeAcademicQuery("CCMASCourse", "create", { data: {} }, "tenant-a"));
  assert.doesNotThrow(() => scopeAcademicQuery("CCMASCourse", "findMany", {}, "tenant-a"));
  assert.throws(() => scopeAcademicQuery("CCMASProgramme", "findMany", { include: { linkedProgrammes: true } }, "tenant-a"));
});

it("allows raw SQL only when it filters on the same school", () => {
  const tagged = (strings: TemplateStringsArray, ...values: unknown[]) => [strings, ...values];
  assert.doesNotThrow(() => assertRawScoped(tagged`SELECT "id" FROM "Course" WHERE "id" = ${"c1"} AND "institutionId" = ${"tenant-a"}`, "tenant-a"));
  assert.doesNotThrow(() => assertRawScoped({ strings: ['SELECT 1 WHERE "institutionId" = ', ""], values: ["tenant-a"] }, "tenant-a"));
  assert.throws(() => assertRawScoped(tagged`SELECT "id" FROM "Course" WHERE "institutionId" = ${"tenant-b"}`, "tenant-a"));
  assert.throws(() => assertRawScoped(tagged`SELECT "id" FROM "Course" WHERE "title" = ${"tenant-a"}`, "tenant-a"));
  assert.throws(() => assertRawScoped(tagged`SELECT * FROM "Course"`, "tenant-a"));
  assert.throws(() => assertRawScoped("SELECT 1", "tenant-a"));
  // An advisory lock and the vector search path read no table.
  assert.doesNotThrow(() => assertRawScoped(tagged`SELECT pg_advisory_xact_lock(hashtextextended(${"k"}, 0))::text`, "tenant-a"));
  assert.doesNotThrow(() => assertRawScoped(tagged`SET LOCAL search_path = public, extensions`, "tenant-a"));
  assert.throws(() => assertRawScoped(tagged`SET LOCAL search_path = public; DELETE FROM "Course"`, "tenant-a"));
  assert.doesNotThrow(() => assertRawScoped(tagged`SELECT pg_advisory_xact_lock(hashtext(${"session-1"}))::text`, "tenant-a"));
  assert.throws(() => assertRawScoped(tagged`SELECT pg_advisory_xact_lock(hashtext(${"s"})), * FROM "Course"`, "tenant-a"));
});
