// The ownership planner (phase 2 step 2) and the model map it runs on.
import { it } from "node:test";
import assert from "node:assert/strict";
import { Prisma } from "@/generated/prisma-elearning";
import { buildElearningModels, NOT_LINKS, type ModelSpec } from "@/services/e-learning/tenancy/ownership-model";
import { blockingGroups, planOwnership, type Row, type Snapshot } from "../services/e-learning/ownership-plan";

const col = (field: string) => ({ field, column: field });
const id = [col("id")];
// A small academic chain (Session <- Course <- Result) and two AI models.
const specs: ModelSpec[] = [
  { name: "Session", table: "Session", group: "academic", keys: id, links: [], users: [], relations: [] },
  { name: "Course", table: "Course", group: "academic", keys: id, links: [{ columns: [col("sessionId")], target: "Session", targetColumns: id }], users: [], relations: [] },
  { name: "Result", table: "Result", group: "academic", keys: id, links: [{ columns: [col("courseId")], target: "Course", targetColumns: id }], users: [col("studentUserId")], relations: [] },
  { name: "Chat", table: "Chat", group: "ai", keys: id, links: [{ columns: [col("courseId")], target: "Course", targetColumns: id }, { columns: [col("parentId")], target: "Chat", targetColumns: id }], users: [col("studentId")], relations: [] },
  { name: "Alert", table: "Alert", group: "ai", keys: id, links: [{ columns: [col("chatId")], target: "Chat", targetColumns: id, optional: true }], users: [], mayStayEmpty: true, relations: [] },
];

function snapshot(rows: Record<string, Row[]>, memberships: Record<string, string> = {}, extra: Partial<Snapshot> = {}): Snapshot {
  return {
    rows: new Map(Object.entries(rows).map(([model, list]) => [model, list.map((row) => ({ institutionId: null, ...row }))])),
    memberships: new Map(Object.entries(memberships)),
    workspaces: new Set(["A", "B"]),
    buddy: [],
    ...extra,
  };
}
const filled = (plan: ReturnType<typeof planOwnership>, group: "academic" | "ai" | "buddy") =>
  Object.fromEntries(plan.fills[group].flatMap((f) => f.keys.map((k) => [`${f.model}:${k.join(",")}`, f.institutionId])));

it("gives a linked group the one school its users and records point at", () => {
  const plan = planOwnership(specs, snapshot({
    Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }, { id: "r2", courseId: "c1", studentUserId: "u2" }],
  }, { u1: "A", u2: "A" }));
  assert.deepEqual(filled(plan, "academic"), { "Session:s1": "A", "Course:c1": "A", "Result:r1": "A", "Result:r2": "A" });
  assert.equal(plan.uncertain.length, 0);
  assert.deepEqual(plan.counts.academic.Result, { rows: 2, owned: 0, fill: 2, uncertain: 0, empty: 0 });
});

it("uses an institutionId a record already has, and only fills the empty ones", () => {
  const plan = planOwnership(specs, snapshot({ Session: [{ id: "s1", institutionId: "B" }], Course: [{ id: "c1", sessionId: "s1" }] }));
  assert.deepEqual(filled(plan, "academic"), { "Course:c1": "B" });
  assert.equal(plan.counts.academic.Session.owned, 1);
});

it("stops on two schools, and shows which records point at each", () => {
  const plan = planOwnership(specs, snapshot({
    Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }, { id: "r2", courseId: "c1", studentUserId: "u2" }],
  }, { u1: "A", u2: "B" }));
  assert.deepEqual(plan.fills.academic, []);
  assert.equal(plan.uncertain.length, 1);
  assert.deepEqual(plan.uncertain[0].reasons, ["two-or-more-schools"]);
  assert.deepEqual(plan.uncertain[0].schools.A.examples, ["Result[r1].studentUserId: user u1"]);
  assert.deepEqual(plan.uncertain[0].schools.B.examples, ["Result[r2].studentUserId: user u2"]);
  assert.equal(plan.uncertain[0].records.length, 4);
});

it("stops when nothing points at a school, a user has no membership, or an ID points at nothing", () => {
  const none = planOwnership(specs, snapshot({ Session: [{ id: "s1" }] }));
  assert.deepEqual(none.uncertain.map((u) => u.reasons), [["no-evidence"]]);
  const noMember = planOwnership(specs, snapshot({ Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }, { id: "r2", courseId: "c1", studentUserId: "ghost" }] }, { u1: "A" }));
  assert.deepEqual(noMember.uncertain.map((u) => u.reasons), [["user-without-membership"]]);
  assert.deepEqual(noMember.fills.academic, []);
  const dangling = planOwnership(specs, snapshot({ Course: [{ id: "c1", sessionId: "gone" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }] }, { u1: "A" }));
  assert.deepEqual(dangling.uncertain.map((u) => u.reasons), [["missing-record"]]);
  assert.match(dangling.uncertain[0].problems[0], /Course\[c1\]\.sessionId: Session gone not found/);
});

it("keeps unrelated groups apart: one uncertain group doesn't stop another", () => {
  const plan = planOwnership(specs, snapshot({
    Session: [{ id: "s1" }, { id: "s2" }], Course: [{ id: "c1", sessionId: "s1" }, { id: "c2", sessionId: "s2" }],
    Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }],
  }, { u1: "A" }));
  assert.deepEqual(filled(plan, "academic"), { "Session:s1": "A", "Course:c1": "A", "Result:r1": "A" });
  assert.deepEqual(plan.uncertain.map((u) => u.records.map((r) => r.key[0]).sort()), [["c2", "s2"]]);
});

it("refuses a school with no AcademicWorkspace for academic records", () => {
  const plan = planOwnership(specs, snapshot({ Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }] }, { u1: "C" }));
  assert.deepEqual(plan.uncertain.map((u) => u.reasons), [["school-has-no-workspace"]]);
});

it("handles cycles", () => {
  const plan = planOwnership(specs, snapshot({ Chat: [{ id: "x", parentId: "y", studentId: "u1" }, { id: "y", parentId: "x" }] }, { u1: "A" }));
  assert.deepEqual(filled(plan, "ai"), { "Chat:x": "A", "Chat:y": "A" });
});

it("gives AI records their academic record's school, without changing the academic result", () => {
  const rows = { Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Result: [{ id: "r1", courseId: "c1", studentUserId: "u1" }] };
  const agree = planOwnership(specs, snapshot({ ...rows, Chat: [{ id: "x", courseId: "c1", studentId: "u1" }] }, { u1: "A" }));
  assert.deepEqual(filled(agree, "ai"), { "Chat:x": "A" });
  // A student from school B chatting about school A's course: the chat is uncertain; school A's records are not.
  const cross = planOwnership(specs, snapshot({ ...rows, Chat: [{ id: "x", courseId: "c1", studentId: "u2" }] }, { u1: "A", u2: "B" }));
  assert.deepEqual(filled(cross, "academic"), { "Session:s1": "A", "Course:c1": "A", "Result:r1": "A" });
  assert.deepEqual(cross.uncertain.map((u) => [u.group, u.reasons]), [["ai", ["two-or-more-schools"]]]);
  // Pointing at an academic record whose owner is uncertain.
  const unsure = planOwnership(specs, snapshot({ Session: [{ id: "s1" }], Course: [{ id: "c1", sessionId: "s1" }], Chat: [{ id: "x", courseId: "c1", studentId: "u1" }] }, { u1: "A" }));
  assert.deepEqual(unsure.uncertain.find((u) => u.group === "ai")?.reasons, ["depends-on-uncertain"]);
  // An AI record pointing at a course that doesn't exist.
  const gone = planOwnership(specs, snapshot({ Chat: [{ id: "x", courseId: "nope", studentId: "u1" }] }, { u1: "A" }));
  assert.deepEqual(gone.uncertain.map((u) => u.reasons), [["missing-record"]]);
});

it("lets alerts stay empty when nothing points at a school, and fills them when something does", () => {
  const plan = planOwnership(specs, snapshot({ Chat: [{ id: "x", studentId: "u1" }], Alert: [{ id: "a1", chatId: "x" }, { id: "a2", chatId: "free-text" }, { id: "a3" }] }, { u1: "A" }));
  assert.deepEqual(filled(plan, "ai"), { "Chat:x": "A", "Alert:a1": "A" });
  assert.equal(plan.counts.ai.Alert.empty, 2);
  assert.deepEqual(blockingGroups(plan, ["ai"]), []);
});

it("gives a Buddy listing its creator's school, and stops without a membership or on a different school", () => {
  const plan = planOwnership(specs, snapshot({}, { u1: "A", u2: "B" }, {
    buddy: [{ id: "b1", creatorId: "u1", institutionId: null }, { id: "b2", creatorId: "ghost", institutionId: null }, { id: "b3", creatorId: "u2", institutionId: "A" }, { id: "b4", creatorId: "u2", institutionId: "B" }],
  }));
  assert.deepEqual(filled(plan, "buddy"), { "BuddyListing:b1": "A" });
  assert.deepEqual(plan.uncertain.map((u) => [u.records[0].key[0], u.reasons]), [["b2", ["user-without-membership"]], ["b3", ["two-or-more-schools"]]]);
  assert.equal(plan.counts.buddy.BuddyListing.owned, 1);
  assert.equal(blockingGroups(plan, ["academic", "ai"]).length, 0);
  assert.equal(blockingGroups(plan, ["buddy"]).length, 2);
});

it("maps all 43 academic and 32 AI models, and accounts for every ID column", () => {
  const models = buildElearningModels();
  // Includes staff/student lists and institution-wide academic policy configuration.
  assert.equal(models.filter((m) => m.group === "academic").length, 43);
  assert.equal(models.filter((m) => m.group === "ai").length, 32);
  const names = new Set(models.map((m) => m.name));
  for (const spec of models) {
    const dmmf = Prisma.dmmf.datamodel.models.find((m) => m.name === spec.name)!;
    const covered = new Set([...spec.keys, ...spec.links.flatMap((l) => l.columns), ...spec.users].map((c) => c.field));
    for (const field of dmmf.fields) {
      if (field.kind !== "scalar" || field.type !== "String" || field.name === "institutionId" || !/Id$/.test(field.name)) continue;
      assert.ok(covered.has(field.name) || NOT_LINKS[spec.name]?.[field.name], `${spec.name}.${field.name} is not a link, user or key, and not in NOT_LINKS`);
    }
    // Every relation to another owned model is a link.
    for (const field of dmmf.fields) {
      if (field.kind !== "object" || !field.relationFromFields?.length || !names.has(field.type)) continue;
      assert.ok(spec.links.some((l) => l.target === field.type && l.columns.map((c) => c.field).join() === field.relationFromFields!.join()), `${spec.name}.${field.name} is missing from the links`);
    }
  }
  assert.ok(models.find((m) => m.name === "RevisionAdminAlert")?.mayStayEmpty);
  assert.equal(models.filter((m) => m.mayStayEmpty).length, 1);
});
