// src/services/e-learning/tenancy/ownership-guard.ts
//
// Every new academic or AI record gets its school (phase 2 step 3,
// todo/phase-2-academic-separation.md). A Prisma query extension on the E-Learning client:
// for each create, createMany, upsert, and nested create, connect or update inside a write,
// it works out the school from
//   - the records it points at (its parents, by ID column or `connect`),
//   - the existing record a nested write hangs off, and
//   - the users it names (their verified membership in Core),
// and from an `institutionId` the caller passes (taken from the verified membership). Never
// from the browser or a payload: callers that pass it must have read it from the database.
//
// - One school: it is set on every record the write creates.
// - Two schools: refused as not found (404). One school's write can't touch another's records.
// - None: refused. Only alerts may be saved without a school (decision 3).
// - The school's AcademicWorkspace must exist (the owner foreign key needs it).
// - An update can't set or change institutionId.
//
// Until ownership is filled in (`npm run elearning:ownership`), an older parent can still have
// no school. A child linked to it by one of the 54 `(institutionId, parentId)` foreign keys
// then stays empty too, because a school on the child would fail that key; so does a child
// whose only link is to such a parent. The ownership command fills both in. Steps 4 and 17
// make the column required, which ends this case.
//
// Lookups run inside the caller's transaction, so a parent created earlier in the same
// transaction is found.

import type { PrismaClient } from "@/generated/prisma-elearning";
import { ServiceError, notFound } from "@/lib/service-error";
import { buildElearningModels, type ModelSpec } from "./ownership-model";

type Obj = Record<string, unknown>;
const isObj = (value: unknown): value is Obj => !!value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);
const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : value === undefined ? [] : [value]);

/** Core User.id -> institutionId, for verified memberships only. */
export type MembershipLookup = (userIds: string[]) => Promise<Map<string, string>>;

export class MissingSchoolError extends ServiceError {
  constructor(model: string) {
    super(500, `Couldn't save this ${model} record: it isn't linked to a school.`);
  }
}

interface Lookup { model: string; where: Obj; foreignKey: boolean; self?: boolean }
interface Group {
  creates: { model: string; data: Obj }[];
  explicit: Set<string>;
  lookups: Lookup[];
  users: Set<string>;
  /** The top-level update names a school: it must be the record's current one. */
  namesSchool?: string;
}
interface Owner { institutionId: string | null }
interface ResolutionReads {
  parents: Map<string, Owner | null>;
  workspaces: Map<string, Owner | null>;
  memberships: Map<string, string>;
}
interface ParentDelegate {
  findUnique(args: unknown): Promise<Owner | null>;
  findMany(args: unknown): Promise<(Owner & Obj)[]>;
}
const lookupKey = (lookup: Pick<Lookup, "model" | "where">) => `${lookup.model}\u0000${JSON.stringify(lookup.where)}`;
const newGroup = (): Group => ({ creates: [], explicit: new Set(), lookups: [], users: new Set() });
const unchangeable = () => new ServiceError(400, "A record's school can't be changed.");

const CREATES = new Set(["create", "createMany", "createManyAndReturn"]);
const delegateOf = (model: string) => model[0].toLowerCase() + model.slice(1);

export function ownershipGuard(base: PrismaClient, memberships: MembershipLookup, specs: ModelSpec[] = buildElearningModels()) {
  const byName = new Map(specs.map((s) => [s.name, s]));

  // Copies `data`, recording what it says about the school. `create`: a new record of `model`.
  // `top`: the record the operation itself updates (not a nested one).
  function walk(model: string, data: unknown, group: Group, create: boolean, top = false): unknown {
    if (!isObj(data)) return data;
    const spec = byName.get(model)!;
    const copy: Obj = { ...data };
    if (create) {
      group.creates.push({ model, data: copy });
      if (typeof copy.institutionId === "string") group.explicit.add(copy.institutionId);
      else if (copy.institutionId !== undefined && copy.institutionId !== null) throw new ServiceError(400, "Invalid school.");
    } else if (copy.institutionId !== undefined) {
      // The scoped client repeats the school on updates. Allowed only when unchanged.
      const named = scalar(copy.institutionId);
      if (typeof named !== "string") throw unchangeable();
      group.explicit.add(named);
      if (top) group.namesSchool = named;
    }
    for (const link of spec.links) {
      const values = link.columns.map((c) => scalar(copy[c.field]));
      if (values.every((v) => typeof v === "string")) {
        group.lookups.push({ model: link.target, where: Object.fromEntries(link.targetColumns.map((c, i) => [c.field, values[i]])), foreignKey: !!link.foreignKey });
      }
    }
    for (const user of spec.users) {
      const value = scalar(copy[user.field]);
      if (typeof value === "string") group.users.add(value);
    }
    for (const relation of spec.relations) {
      const nested = copy[relation.name];
      if (!isObj(nested)) continue;
      const ops: Obj = { ...nested };
      const target = relation.target;
      const lookup = (where: unknown) => { if (isObj(where)) group.lookups.push({ model: target, where, foreignKey: relation.foreignKey }); };
      for (const [op, input] of Object.entries(nested)) {
        if (op === "create") ops.create = mapList(input, (item) => walk(target, item, group, true));
        else if (op === "createMany") ops.createMany = isObj(input) ? { ...input, data: mapList(input.data, (item) => walk(target, item, group, true)) } : input;
        else if (op === "connect" || op === "set") asList(input).forEach(lookup);
        else if (op === "connectOrCreate") ops.connectOrCreate = mapList(input, (item) => {
          if (!isObj(item)) return item;
          lookup(item.where);
          return { ...item, create: walk(target, item.create, group, true) };
        });
        else if (op === "update") ops.update = mapList(input, (item) => isObj(item) && "data" in item && isObj(item.data) && ("where" in item || Object.keys(item).length === 1)
          ? { ...item, data: walk(target, item.data, group, false) }
          : walk(target, item, group, false));
        else if (op === "updateMany") ops.updateMany = mapList(input, (item) => isObj(item) ? { ...item, data: walk(target, item.data, group, false) } : item);
        else if (op === "upsert") ops.upsert = mapList(input, (item) => isObj(item)
          ? { ...item, create: walk(target, item.create, group, true), update: walk(target, item.update, group, false) }
          : item);
      }
      copy[relation.name] = ops;
    }
    return copy;
  }

  async function prepareReads(groups: Group[], client: PrismaClient): Promise<ResolutionReads> {
    // These caches live for ONE write, never across requests or transaction steps.
    // Keep each row's ownership group separate; only share the database reads.
    const parents = new Map<string, Owner | null>();
    const batches = new Map<string, { field: string; ids: Set<string> }>();
    for (const lookup of groups.flatMap(group => group.lookups)) {
      const spec = byName.get(lookup.model)!;
      if (spec.keys.length !== 1) continue;
      const field = spec.keys[0].field;
      if (Object.keys(lookup.where).length !== 1 || typeof lookup.where[field] !== "string") continue;
      if (!batches.has(lookup.model)) batches.set(lookup.model, { field, ids: new Set() });
      batches.get(lookup.model)!.ids.add(lookup.where[field] as string);
    }
    for (const [model, { field, ids }] of batches) {
      const delegate = (client as unknown as Record<string, ParentDelegate>)[delegateOf(model)];
      const values = [...ids];
      for (let start = 0; start < values.length; start += 500) {
        const chunk = values.slice(start, start + 500);
        const rows = await delegate.findMany({ where: { [field]: { in: chunk } }, select: { [field]: true, institutionId: true } });
        const found = new Map(rows.map(row => [row[field], { institutionId: row.institutionId }]));
        for (const id of chunk) parents.set(lookupKey({ model, where: { [field]: id } }), found.get(id) ?? null);
      }
    }
    const users = [...new Set(groups.flatMap(group => [...group.users]))];
    return { parents, workspaces: new Map(), memberships: users.length ? await memberships(users) : new Map() };
  }

  async function resolve(group: Group, client: PrismaClient, reads: ResolutionReads) {
    if (!group.creates.length && !group.lookups.length && !group.users.size) return;
    const schools = new Set(group.explicit);
    let unownedParent = false; // through one of the 54 foreign keys
    let unownedLink = false; // through any link
    let current: string | null | undefined;
    for (const lookup of group.lookups) {
      const key = lookupKey(lookup);
      if (!reads.parents.has(key)) {
        const delegate = (client as unknown as Record<string, ParentDelegate>)[delegateOf(lookup.model)];
        // Preserve full findUnique semantics for compound/filtered lookups.
        // Connection/transaction failures must propagate, not become missing parents.
        reads.parents.set(key, await delegate.findUnique({ where: lookup.where, select: { institutionId: true } }));
      }
      const found = reads.parents.get(key)!;
      if (lookup.self) current = found ? found.institutionId : undefined;
      if (!found) continue; // A missing parent is refused by its own foreign key or check.
      if (found.institutionId) schools.add(found.institutionId);
      else { unownedLink = true; if (lookup.foreignKey) unownedParent = true; }
    }
    for (const user of group.users) {
      const school = reads.memberships.get(user);
      if (school) schools.add(school);
    }

    if (schools.size > 1) throw notFound();
    // Naming a school on an update never assigns one: the record must already have it.
    if (group.namesSchool !== undefined && current !== undefined && current !== group.namesSchool) throw unchangeable();
    const [school] = schools;
    if (!group.creates.length) return;
    if (!school || unownedParent) {
      if (unownedParent && group.explicit.size) throw new ServiceError(409, "A related record has no school yet. Run `npm run elearning:ownership` first.");
      // Stays empty with its parent until the ownership command fills both.
      if (unownedParent || unownedLink) return;
      const missing = group.creates.find((c) => !byName.get(c.model)!.mayStayEmpty);
      if (missing) throw new MissingSchoolError(missing.model);
      return;
    }
    if (group.creates.some((c) => byName.get(c.model)!.group === "academic")) {
      if (!reads.workspaces.has(school)) reads.workspaces.set(school, await client.academicWorkspace.findUnique({ where: { institutionId: school }, select: { institutionId: true } }));
      const workspace = reads.workspaces.get(school);
      if (!workspace) throw new ServiceError(409, "This school's E-Learning workspace hasn't been set up yet.");
    }
    for (const create of group.creates) create.data.institutionId = school;
  }

  return {
    name: "academic-ownership-guard",
    query: {
      async $allOperations({ model, operation, args, query, __internalParams }: {
        model?: string; operation: string; args: unknown; query: (args: unknown) => Promise<unknown>;
        __internalParams?: { transaction?: { kind?: string } };
      }) {
        if (!model || !byName.has(model) || !isObj(args)) return query(args);
        const transaction = __internalParams?.transaction;
        const client = transaction?.kind === "itx"
          ? (base as unknown as { _createItxClient(t: unknown): PrismaClient })._createItxClient(transaction)
          : base;
        const next: Obj = { ...args };
        const groups: Group[] = [];
        if (CREATES.has(operation)) {
          next.data = mapList(args.data, (row) => { const group = newGroup(); groups.push(group); return walk(model, row, group, true); });
        } else if (operation === "upsert") {
          const group = newGroup(); groups.push(group);
          if (isObj(args.where)) group.lookups.push({ model, where: args.where, foreignKey: true, self: true });
          next.create = walk(model, args.create, group, true);
          next.update = walk(model, args.update, group, false, true);
        } else if (operation === "update") {
          const group = newGroup(); groups.push(group);
          next.data = walk(model, args.data, group, false, true);
          // Only look the record up when the write creates, relinks or names a school.
          if (group.creates.length || group.lookups.length || group.users.size || group.namesSchool !== undefined) {
            if (isObj(args.where)) group.lookups.push({ model, where: args.where, foreignKey: true, self: true });
          }
        } else if (operation === "updateMany" || operation === "updateManyAndReturn") {
          // Only the scoped client's own repeat of the school its filter is bound to.
          const bound = isObj(args.where) ? args.where.institutionId : undefined;
          for (const data of asList(args.data)) if (isObj(data) && data.institutionId !== undefined && (typeof bound !== "string" || scalar(data.institutionId) !== bound)) throw unchangeable();
          return query(args);
        } else {
          return query(args);
        }
        const reads = await prepareReads(groups, client);
        for (const group of groups) await resolve(group, client, reads);
        return query(next);
      },
    },
  };
}

function scalar(value: unknown) {
  return isObj(value) && "set" in value ? value.set : value;
}

function mapList(value: unknown, fn: (item: unknown) => unknown) {
  return Array.isArray(value) ? value.map(fn) : fn(value);
}
