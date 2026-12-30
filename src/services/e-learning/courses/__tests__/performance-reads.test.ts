import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { listCurriculumVersions } from "../curriculum-management.service";
import { listManagedCourses, COURSE_USAGE_SELECT } from "../course-management.service";
import type { AcademicScope } from "../../tenancy/context";

it("uses status totals and bounded database aggregates instead of fetching allocations", async () => {
  const calls: unknown[] = [];
  let rawValues: unknown[] = [];
  const scope = { institutionId: "school", db: {
    curriculum: {
      count: async (args: unknown) => { calls.push(args); return 2; },
      groupBy: async () => [{ status: "PUBLISHED", _count: 5 }, { status: "SAVED", _count: 3 }],
      findMany: async (args: { take: number; include?: unknown }) => {
        assert.equal(args.take, 20);
        assert.equal(args.include, undefined);
        return [{ id: "version" }];
      },
    },
    $queryRaw: async (_sql: TemplateStringsArray, ...values: unknown[]) => {
      rawValues = values;
      return [{ curriculumId: "version", allocations: 8, uniqueCourses: 4, programmes: 2 }];
    },
  } } as unknown as AcademicScope;
  const result = await listCurriculumVersions(scope);
  assert.equal(result.total, 8);
  assert.equal(calls.length, 0, "Unfiltered totals must reuse the status aggregate without an extra count query");
  assert.deepEqual(rawValues, ["school", ["version"]]);
  assert.deepEqual(result.versions[0], { id: "version", allocations: 8, uniqueCourses: 4, programmes: 2 });
  calls.length = 0;
  assert.equal((await listCurriculumVersions(scope, { status: "published" })).total, 2);
  assert.equal(calls.length, 1, "Filtered totals need exactly one separate count query");
});
it("skips allocation aggregation when a curriculum page contains no versions", async () => {
  const scope = { institutionId: "school", db: {
    curriculum: { count: async () => 0, groupBy: async () => [], findMany: async () => [] },
    $queryRaw: async () => { throw new Error("Unexpected allocation query"); },
  } } as unknown as AcademicScope;
  assert.deepEqual((await listCurriculumVersions(scope)).versions, []);
});
it("retains legacy course placements, deduplicates display placements and preserves usage guards", async () => {
  const programme = { id: "programme", name: "Computing", code: "CMP" };
  let legacyQueries = 0;
  const scope = { institutionId: "school", db: {
    course: { findMany: async () => [{
      id: "course", code: "CMP 100", title: "Computing", creditUnits: 3, description: null,
      departmentId: null, programmeId: null, isActive: true, department: null, programme: null,
      _count: Object.fromEntries(Object.keys(COURSE_USAGE_SELECT).map(key => [key, 0])),
      curriculumCourses: [
        { level: 100, curriculumId: "modern", programme },
        { level: 100, curriculumId: "duplicate-version", programme },
        { level: 200, curriculumId: "legacy", programme: null },
      ],
    }] },
    curriculum: { findMany: async () => { legacyQueries++; return [{ id: "legacy", programme }]; } },
    chatConversation: { groupBy: async () => [{ courseId: "course", _count: 2 }] },
    aiCallLog: { groupBy: async () => [] }, learningLessonRun: { groupBy: async () => [] },
  } } as unknown as AcademicScope;
  const [course] = await listManagedCourses(scope);
  assert.equal(legacyQueries, 1);
  assert.equal(course.curriculumCourses.length, 2);
  assert.equal(course.references.conversations, 2);
  assert.equal(course.canDelete, false);
  assert.equal("_count" in course, false, "Do not serialize duplicate usage data");
});
it("does not query AI usage tables for an empty course catalogue", async () => {
  const scope = { institutionId: "school", db: {
    course: { findMany: async () => [] },
  } } as unknown as AcademicScope;
  assert.deepEqual(await listManagedCourses(scope), []);
});
