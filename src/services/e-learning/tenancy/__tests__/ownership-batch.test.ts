import { it } from "node:test";
import assert from "node:assert/strict";
import type { PrismaClient } from "@/generated/prisma-elearning";
import { MissingSchoolError, ownershipGuard } from "../ownership-guard";
import type { ModelSpec } from "../ownership-model";

const col = (field: string) => ({ field, column: field });
const model = (name: string): ModelSpec => ({ name, table: name, group: "academic", keys: [col("id")], links: [], users: [], relations: [] });
const specs: ModelSpec[] = [
  { ...model("Course"), links: ["Department", "Programme"].map(target => ({ columns: [col(target === "Department" ? "departmentId" : "programmeId")], target, targetColumns: [col("id")], foreignKey: true })), relations: [{ name: "department", target: "Department", foreignKey: true }] },
  model("Department"), model("Programme"),
  { ...model("Trace"), group: "ai", users: [col("studentId")] },
];
type Row = { id: string; institutionId: string | null };
type Call = { method: string; model: string; where: Record<string, unknown> };
function fixture() {
  const rows: Record<string, Row[]> = { Department: [{ id: "d-a", institutionId: "A" }, { id: "d-b", institutionId: "B" }], Programme: [{ id: "p-a", institutionId: "A" }, { id: "p-b", institutionId: "B" }], Course: [], Trace: [] };
  const calls: Call[] = [], workspace = new Set(["A", "B"]), membershipCalls: string[][] = [];
  const users = new Map([["u-a", "A"], ["u-b", "B"]]);
  let writes = 0;
  const delegates = Object.fromEntries(specs.map(spec => [spec.name[0].toLowerCase() + spec.name.slice(1), {
    findMany: async ({ where }: { where: { id: { in: string[] } } }) => { calls.push({ model: spec.name, method: "findMany", where }); return rows[spec.name].filter(row => where.id.in.includes(row.id)); },
    findUnique: async ({ where }: { where: Record<string, unknown> }) => { calls.push({ model: spec.name, method: "findUnique", where }); return rows[spec.name].find(row => row.id === where.id) ?? null; },
  }]));
  const base = Object.assign(delegates, { academicWorkspace: { findUnique: async ({ where }: { where: { institutionId: string } }) => { calls.push({ model: "Workspace", method: "findUnique", where }); return workspace.has(where.institutionId) ? { institutionId: where.institutionId } : null; } } });
  const guard = ownershipGuard(base as unknown as PrismaClient, async ids => { membershipCalls.push(ids); return new Map(ids.flatMap(id => users.has(id) ? [[id, users.get(id)!] as const] : [])); }, specs);
  async function run(data: Record<string, unknown>[], name = "Course") {
    return guard.query.$allOperations({ model: name, operation: "createMany", args: { data }, query: async args => { writes++; return args; } }) as Promise<{ data: Record<string, unknown>[] }>;
  }
  return { rows, calls, workspace, membershipCalls, base, guard, run, writes: () => writes };
}

it("validates 288 courses with one parent query per model and one workspace check", async () => {
  const f = fixture();
  const data = Array.from({ length: 288 }, (_, i) => ({ code: `C ${i}`, departmentId: "d-a", programmeId: "p-a", institutionId: "A" }));
  const before = JSON.stringify(data);
  const result = await f.run(data);
  assert.equal(result.data.length, 288); assert.ok(result.data.every(row => row.institutionId === "A"));
  assert.deepEqual(f.calls.map(call => [call.model, call.method]), [["Department", "findMany"], ["Programme", "findMany"], ["Workspace", "findUnique"]]);
  assert.equal(f.membershipCalls.length, 0); assert.equal(f.writes(), 1); assert.equal(JSON.stringify(data), before);
});

it("batches distinct parent IDs as well as repeated IDs, with bounded query sizes", async () => {
  const f = fixture();
  f.rows.Department = Array.from({ length: 1001 }, (_, i) => ({ id: `d-${i}`, institutionId: "A" }));
  await f.run(f.rows.Department.map(row => ({ departmentId: row.id })));
  const batches = f.calls.filter(call => call.model === "Department");
  assert.equal(batches.length, 3);
  assert.ok(batches.every(call => ((call.where.id as { in: string[] }).in.length <= 500)));
  assert.equal(f.calls.filter(call => call.model === "Workspace").length, 1);
});

it("keeps different rows' schools separate and refuses a cross-school parent before writing", async () => {
  const f = fixture();
  const result = await f.run([{ departmentId: "d-a", programmeId: "p-a" }, { departmentId: "d-b", programmeId: "p-b" }]);
  assert.deepEqual(result.data.map(row => row.institutionId), ["A", "B"]);
  const blocked = fixture();
  await assert.rejects(blocked.run([{ departmentId: "d-a", programmeId: "p-a", institutionId: "A" }, { departmentId: "d-b", programmeId: "p-a", institutionId: "A" }]), { status: 404 });
  assert.equal(blocked.writes(), 0);
});

it("does not lend another row's institution to an orphan or missing workspace", async () => {
  const f = fixture();
  await assert.rejects(f.run([{ departmentId: "d-a" }, { code: "Orphan" }]), MissingSchoolError);
  assert.equal(f.writes(), 0);
  f.workspace.delete("A");
  await assert.rejects(f.run([{ departmentId: "d-a" }]), { status: 409 });
});

it("refreshes parent and workspace checks for each write, including writes in the same transaction", async () => {
  const f = fixture();
  await f.run([{ departmentId: "d-a", institutionId: "A" }]);
  f.rows.Department[0].institutionId = "B";
  await assert.rejects(f.run([{ departmentId: "d-a", institutionId: "A" }]), { status: 404 });
  f.rows.Department[0].institutionId = "A"; f.workspace.delete("A");
  await assert.rejects(f.run([{ departmentId: "d-a", institutionId: "A" }]), { status: 409 });
  assert.equal(f.writes(), 1);
});

it("shares one membership lookup while applying only each row's own users", async () => {
  const f = fixture();
  const result = await f.run([{ studentId: "u-a" }, { studentId: "u-b" }, { studentId: "u-a" }], "Trace");
  assert.deepEqual(result.data.map(row => row.institutionId), ["A", "B", "A"]);
  assert.deepEqual(f.membershipCalls, [["u-a", "u-b"]]);
  assert.equal(f.calls.length, 0);
  await assert.rejects(f.run([{ studentId: "u-b", institutionId: "A" }], "Trace"), { status: 404 });
});

it("retains compound findUnique semantics and deduplicates identical nested connects", async () => {
  const f = fixture(); let calls = 0;
  const where = { institutionId_code: { institutionId: "A", code: "DEP" } };
  f.base.department.findUnique = async args => { calls++; assert.deepEqual(args.where, where); return { id: "d-a", institutionId: "A" }; };
  const result = await f.run(Array.from({ length: 100 }, () => ({ department: { connect: where } })));
  assert.ok(result.data.every(row => row.institutionId === "A")); assert.equal(calls, 1);
});

it("uses transaction-bound reads and propagates transaction failures before writing", async () => {
  const f = fixture(); let usedTransaction = false;
  const tx = { ...f.base, department: { ...f.base.department, findMany: async () => { usedTransaction = true; throw Object.assign(new Error("Expired"), { code: "P2028" }); } } };
  Object.assign(f.base, { _createItxClient: () => tx });
  await assert.rejects(f.guard.query.$allOperations({ model: "Course", operation: "createMany", args: { data: [{ departmentId: "d-a" }] }, __internalParams: { transaction: { kind: "itx" } }, query: async () => { throw new Error("Must not write"); } }), { code: "P2028" });
  assert.equal(usedTransaction, true);
});
