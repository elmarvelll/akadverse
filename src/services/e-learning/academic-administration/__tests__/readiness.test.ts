import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { academicReadiness } from "../readiness";

function fixture() {
  const slots = [{ id: "autumn", name: "Autumn", sequence: 1 }, { id: "spring", name: "Spring", sequence: 2 }];
  const semesters = slots.map((slot, index) => ({
    id: slot.id, name: slot.name, semesterSlotId: slot.id, sequence: slot.sequence,
    isCurrent: index === 0, isActive: true,
    startDate: new Date(index === 0 ? "2040-09-01" : "2041-02-01"),
    endDate: new Date(index === 0 ? "2041-01-31" : "2041-06-30"),
  }));
  const session = { id: "session", name: "2040/2041", startYear: 2040, endYear: 2041, isCurrent: true, isActive: true, completedAt: null, semesters };
  const allocation = { curriculumId: "curriculum", programmeId: "programme", level: 100, semesterSlotId: "autumn", course: { isActive: true } };
  const scope = {
    institutionId: "school",
    db: {
      college: { count: async () => 1 }, department: { count: async () => 1 },
      programme: { findMany: async () => [{ id: "programme", name: "Computing", durationYears: 1 }] },
      course: { count: async () => 1 }, curriculum: { count: async () => 1 },
      semesterSlot: { findMany: async () => slots },
      academicSession: { findMany: async () => [session] },
      curriculumAssignment: { findMany: async () => [{ level: 100, curriculumId: "curriculum", curriculum: { id: "curriculum", programmeId: null, status: "PUBLISHED", isActive: true, publishedAt: new Date() } }] },
      curriculumCourse: { findMany: async () => [allocation] },
      $queryRaw: async () => [{ semesterNames: ["Autumn", "Spring"] }],
    },
  };
  return { scope, session, allocation };
}
const run = (scope: unknown, options?: Parameters<typeof academicReadiness>[3]) =>
  academicReadiness(scope as Parameters<typeof academicReadiness>[0], undefined, undefined, { includeHistory: true, ...options });

it("blocks activation and operations when otherwise valid semester dates fall outside the session years", async () => {
  const { scope, session } = fixture();
  const before = await run(scope);
  assert.equal(before.canActivateSemester, true);
  assert.equal(before.canAccessAcademicOperations, true);
  session.semesters[0].startDate = new Date("2038-09-01");
  session.semesters[0].endDate = new Date("2039-01-31");
  const after = await run(scope);
  assert.equal(after.canActivateSemester, false);
  assert.equal(after.canAccessAcademicOperations, false);
  assert.ok(after.missing.some(message => message.includes("parent academic session")));
});

it("requires all configured semester instances even if the existing instance is valid", async () => {
  const { scope, session } = fixture();
  assert.equal((await run(scope)).canAccessAcademicOperations, true);
  session.semesters.pop();
  const result = await run(scope);
  assert.equal(result.sessionInstancesComplete, false);
  assert.equal(result.canAccessAcademicOperations, false);
});
it("blocks operations for another current semester even without overlapping dates", async () => {
  const { scope, session } = fixture();
  session.semesters[1].isCurrent = true;
  const result = await run(scope);
  assert.equal(result.canAccessAcademicOperations, false);
  assert.ok(result.missing.some(message => message.includes("currently active")));
});
it("keeps coverage failures separate for each level", async () => {
  const { scope } = fixture();
  scope.db.programme.findMany = async () => [{ id: "programme", name: "Computing", durationYears: 2 }];
  const result = await run(scope);
  assert.equal(result.coverage[0].valid, true);
  assert.equal(result.coverage[1].valid, false);
  assert.equal(result.coverage[0].problems.length, 0);
});
it("does not query historical sessions or repeat foundation/workspace reads when supplied", async () => {
  const { scope, session } = fixture();
  const unexpected = async () => { throw new Error("Duplicate read"); };
  scope.db.academicSession.findMany = unexpected;
  scope.db.$queryRaw = unexpected;
  scope.db.college.count = unexpected;
  scope.db.department.count = unexpected;
  scope.db.programme.findMany = unexpected;
  scope.db.course.count = unexpected;
  scope.db.curriculum.count = unexpected;
  const options = {
    workspace: { isReady: true, semesterNames: ["Autumn", "Spring"] },
    sessions: [session], currentOnly: false,
    foundationData: { colleges: 1, departments: [{}], programmes: [{ id: "programme", name: "Computing", durationYears: 1 }], activeCourses: 1, activePublished: 1 },
  } as unknown as Parameters<typeof academicReadiness>[3];
  assert.equal((await run(scope, options)).canAccessAcademicOperations, true);
});

it("finds conflicting semesters outside the loaded active session", async () => {
  const { scope, session } = fixture();
  const queried: unknown[] = [];
  const db = scope.db as typeof scope.db & { semester: { findFirst: (args: { where: { isCurrent?: boolean } }) => Promise<unknown> } };
  db.semester = { findFirst: async args => {
    queried.push(args);
    return args.where.isCurrent ? { id: "historical-current", name: "Other", academicSession: { name: "Older session" } } : null;
  } };
  scope.db.academicSession.findMany = async () => { throw new Error("Unexpected history read"); };
  const options = { sessions: [session], currentOnly: true } as unknown as Parameters<typeof academicReadiness>[3];
  const result = await run(scope, options);
  assert.equal(result.canAccessAcademicOperations, false);
  assert.ok(result.missing.some(message => message.includes("Older session")));
  assert.equal(queried.length, 2);
});
it("detects overlapping dates in sessions excluded from the active-period payload", async () => {
  const { scope, session } = fixture();
  const db = scope.db as typeof scope.db & { semester: { findFirst: (args: { where: { startDate?: unknown } }) => Promise<unknown> } };
  db.semester = { findFirst: async args => args.where.startDate
    ? { id: "historical-overlap", name: "Overlapping", academicSession: { name: "Older session" } }
    : null };
  const result = await run(scope, { sessions: [session], currentOnly: true } as unknown as Parameters<typeof academicReadiness>[3]);
  assert.equal(result.canAccessAcademicOperations, false);
  assert.ok(result.missing.some(message => message.includes("overlap")));
});
