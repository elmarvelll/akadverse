import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { Prisma } from "@/generated/prisma-elearning";
import { COURSE_USAGE_SELECT, deleteUnusedCourse, editCourse, setCourseActive } from "../course-management.service";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

function periodDatabase(db: Record<string, unknown>) {
  const tx = { ...db, $queryRaw: async () => [], curriculumCourse: { count: async () => 0 } };
  return { ...tx, $transaction: async (work: (tx: unknown) => Promise<unknown>) => work(tx) };
}

function fixture({ linked = "", ai = "", exists = true }: { linked?: string; ai?: string; exists?: boolean } = {}) {
  const calls: string[] = [];
  const tx = {
    $queryRaw: async () => { calls.push("lock"); return exists ? [{ id: "course" }] : []; },
    course: {
      findUnique: async () => { calls.push("usage"); return { id: "course", _count: Object.fromEntries(Object.keys(COURSE_USAGE_SELECT).map(name => [name, name === linked ? 1 : 0])) }; },
      delete: async () => { calls.push("delete"); },
    },
    ...Object.fromEntries(["chatConversation", "aiCallLog", "learningLessonRun"].map(name => [name, { count: async () => name === ai ? 1 : 0 }])),
  };
  return { scope: { institutionId: "school-a", db: { $transaction: async (work: (tx: unknown) => Promise<unknown>) => work(tx) } } as unknown as AcademicScope, calls };
}

it("covers every direct Course list relation so a new dependency cannot silently gain cascading deletion", () => {
  const model = Prisma.dmmf.datamodel.models.find(model => model.name === "Course")!;
  assert.deepEqual(Object.keys(COURSE_USAGE_SELECT).sort(), model.fields.filter(field => field.kind === "object" && field.isList).map(field => field.name).sort());
});

it("locks the institution's course before checking usage and deletes only an unused course", async () => {
  const { scope, calls } = fixture();
  await deleteUnusedCourse(scope, "course");
  assert.deepEqual(calls, ["lock", "usage", "delete"]);
});

it("refuses deletion for every academic dependency, including relations that would otherwise cascade", async () => {
  for (const linked of Object.keys(COURSE_USAGE_SELECT)) {
    const { scope, calls } = fixture({ linked });
    await assert.rejects(deleteUnusedCourse(scope, "course"), error => (error as { status: number }).status === 409);
    assert.equal(calls.includes("delete"), false, linked);
  }
});

it("preserves courses referenced by plain-ID AI records and treats unavailable courses as not found", async () => {
  for (const ai of ["chatConversation", "aiCallLog", "learningLessonRun"]) {
    const { scope, calls } = fixture({ ai });
    await assert.rejects(deleteUnusedCourse(scope, "course"), /Archive it instead/);
    assert.equal(calls.includes("delete"), false);
  }
  const missing = fixture({ exists: false });
  await assert.rejects(deleteUnusedCourse(missing.scope, "foreign-course"), error => (error as { status: number }).status === 404);
  assert.deepEqual(missing.calls, ["lock"]);
});

it("validates edits, refuses foreign departments and code collisions, and changes only course metadata", async () => {
  let updated: unknown;
  let duplicate = false;
  const scope = { institutionId: "school-a", db: periodDatabase({
    course: { findUnique: async ({ where }: { where: { id?: string } }) => where.id ? { id: "course" } : duplicate ? { id: "other" } : null, update: async (input: unknown) => { updated = input; return input; } },
    department: { findUnique: async ({ where }: { where: { id: string } }) => where.id === "own" ? { id: "own" } : null },
  }) } as unknown as AcademicScope;
  const values = { code: " abc   101 ", title: " Example ", creditUnits: 3, departmentId: "own", description: " Description " };
  await assert.rejects(editCourse(scope, "course", { ...values, creditUnits: 1.5 }), /whole number/);
  await assert.rejects(editCourse(scope, "course", { ...values, departmentId: "foreign" }), error => (error as { status: number }).status === 400);
  duplicate = true;
  await assert.rejects(editCourse(scope, "course", values), /already uses/);
  duplicate = false;
  await editCourse(scope, "course", values);
  assert.deepEqual(updated, { where: { id: "course" }, data: { code: "ABC 101", title: "Example", creditUnits: 3, departmentId: "own", description: "Description" } });
});

it("archives and restores using a status-only update and rejects unknown course IDs", async () => {
  const writes: unknown[] = [];
  let count = 1;
  const scope = { institutionId: "school-a", db: periodDatabase({ course: { updateMany: async (input: unknown) => { writes.push(input); return { count }; } } }) } as unknown as AcademicScope;
  await setCourseActive(scope, "course", false); await setCourseActive(scope, "course", true);
  assert.deepEqual(writes, [{ where: { id: "course" }, data: { isActive: false } }, { where: { id: "course" }, data: { isActive: true } }]);
  count = 0;
  await assert.rejects(setCourseActive(scope, "foreign", false), error => (error as { status: number }).status === 404);
});
