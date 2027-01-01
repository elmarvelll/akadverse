// scripts/backfills/services/e-learning/ownership-plan.ts
//
// Works out who owns each record (todo/phase-2-academic-separation.md §2). No database access: it
// takes a snapshot and returns a plan, so the same code previews and, inside the apply transaction,
// decides what to write.
//
// - Academic records linked to each other, directly or through others, form one group, because
//   the composite foreign keys will force them into the same school.
// - A group's evidence: institutionId values its records already have, and the school of every
//   user they name (membership, active or not).
// - Exactly one school, and nothing wrong: the group gets that school. Otherwise it is uncertain
//   and nothing in it is written. Never a guess.
// - AI records are grouped the same way among themselves. The academic records they point at add
//   evidence, but never change an academic group.
// - A Buddy listing takes its creator's school.

import type { ElearningGroup, Group, ModelSpec } from "@/services/e-learning/tenancy/ownership-model";

export type Row = Record<string, unknown>;
export interface BuddyRow { id: string; creatorId: string; institutionId: string | null }
export interface Snapshot {
  /** Model name -> rows, keyed by Prisma field name. */
  rows: Map<string, Row[]>;
  /** Core User.id -> institutionId, from InstitutionMembership (active or not). */
  memberships: Map<string, string>;
  /** Institutions with an AcademicWorkspace (the owner foreign key needs one). */
  workspaces: Set<string>;
  buddy: BuddyRow[];
}

export type Reason =
  | "no-evidence"
  | "two-or-more-schools"
  | "user-without-membership"
  | "missing-record"
  | "depends-on-uncertain"
  | "school-has-no-workspace";

export const REASON_TEXT: Record<Reason, string> = {
  "no-evidence": "nothing points at a school",
  "two-or-more-schools": "evidence for two or more schools",
  "user-without-membership": "names a user with no school membership",
  "missing-record": "points at a record that doesn't exist",
  "depends-on-uncertain": "points at an academic record whose owner is uncertain",
  "school-has-no-workspace": "the school has no AcademicWorkspace",
};

export interface RecordRef { model: string; key: string[] }
export interface UncertainGroup {
  group: Group;
  reasons: Reason[];
  /** School -> the first evidence lines for it, and how many there are in all. */
  schools: Record<string, { count: number; examples: string[] }>;
  problems: string[];
  records: RecordRef[];
}
export interface Fill { model: string; institutionId: string; keys: string[][] }
export interface ModelCounts { rows: number; owned: number; fill: number; uncertain: number; empty: number }
export interface OwnershipPlan {
  fills: Record<Group, Fill[]>;
  uncertain: UncertainGroup[];
  /** Group -> model -> counts. "empty" is records allowed to keep no school (alerts). */
  counts: Record<Group, Record<string, ModelCounts>>;
}

const EXAMPLES = 20;
const BUDDY = "BuddyListing";

type Owner = { status: "certain"; school: string } | { status: "uncertain" } | { status: "empty" };
interface Node { id: string; model: string; key: string[]; row: Row }
interface Bucket {
  nodes: Node[];
  schools: Map<string, { count: number; examples: string[] }>;
  problems: string[];
  reasons: Set<Reason>;
}

class UnionFind {
  private parent = new Map<string, string>();
  find(id: string): string {
    let root = id;
    while (this.parent.has(root) && this.parent.get(root) !== root) root = this.parent.get(root)!;
    let at = id;
    while (at !== root) { const next = this.parent.get(at) ?? root; this.parent.set(at, root); at = next; }
    if (!this.parent.has(root)) this.parent.set(root, root);
    return root;
  }
  union(a: string, b: string) { const ra = this.find(a), rb = this.find(b); if (ra !== rb) this.parent.set(ra, rb); }
}

const label = (node: Pick<Node, "model" | "key">) => `${node.model}[${node.key.join(",")}]`;
const valueKey = (values: unknown[]) => JSON.stringify(values);
const blank = (value: unknown) => value === null || value === undefined || value === "";

export function planOwnership(specs: ModelSpec[], snapshot: Snapshot): OwnershipPlan {
  const specByName = new Map(specs.map((s) => [s.name, s]));
  const nodes = new Map<string, Node>();
  const nodesByModel = new Map<string, Node[]>();
  for (const spec of specs) {
    const list: Node[] = [];
    for (const row of snapshot.rows.get(spec.name) ?? []) {
      const key = spec.keys.map((k) => String(row[k.field]));
      const node: Node = { id: `${spec.name}\u0000${valueKey(key)}`, model: spec.name, key, row };
      nodes.set(node.id, node);
      list.push(node);
    }
    nodesByModel.set(spec.name, list);
  }

  // Target lookups by (model, columns): the columns are the target's id or another unique column.
  const indexes = new Map<string, Map<string, Node>>();
  const lookup = (model: string, fields: string[], values: unknown[]) => {
    const name = `${model}\u0000${fields.join(",")}`;
    let index = indexes.get(name);
    if (!index) {
      index = new Map();
      for (const node of nodesByModel.get(model) ?? []) index.set(valueKey(fields.map((f) => node.row[f])), node);
      indexes.set(name, index);
    }
    return index.get(valueKey(values));
  };

  const addSchool = (bucket: Bucket, school: string, evidence: string) => {
    const entry = bucket.schools.get(school) ?? { count: 0, examples: [] };
    entry.count++;
    if (entry.examples.length < EXAMPLES) entry.examples.push(evidence);
    bucket.schools.set(school, entry);
  };
  const userEvidence = (bucket: Bucket, node: Node, spec: ModelSpec) => {
    for (const user of spec.users) {
      const userId = node.row[user.field];
      if (blank(userId)) continue;
      const school = snapshot.memberships.get(String(userId));
      if (school) addSchool(bucket, school, `${label(node)}.${user.field}: user ${userId}`);
      else { bucket.reasons.add("user-without-membership"); bucket.problems.push(`${label(node)}.${user.field}: user ${userId} has no membership`); }
    }
  };
  const ownEvidence = (bucket: Bucket, node: Node) => {
    const current = node.row.institutionId;
    if (!blank(current)) addSchool(bucket, String(current), `${label(node)}: already set`);
  };

  // Groups `group`'s records by `connect` links, collects evidence with `evidence`, and decides each group.
  const solve = (group: ElearningGroup, evidence: (bucket: Bucket, node: Node, spec: ModelSpec) => void) => {
    const groupSpecs = specs.filter((s) => s.group === group);
    const uf = new UnionFind();
    const missing: { node: Node; text: string }[] = [];
    for (const spec of groupSpecs) for (const node of nodesByModel.get(spec.name)!) {
      uf.find(node.id);
      for (const link of spec.links) {
        if (specByName.get(link.target)?.group !== group) continue;
        const values = link.columns.map((c) => node.row[c.field]);
        if (values.some(blank)) continue;
        const target = lookup(link.target, link.targetColumns.map((c) => c.field), values);
        if (target) uf.union(node.id, target.id);
        else if (!link.optional) missing.push({ node, text: `${label(node)}.${link.columns.map((c) => c.field).join(",")}: ${link.target} ${values.join(",")} not found` });
      }
    }
    const buckets = new Map<string, Bucket>();
    const bucketOf = (node: Node) => {
      const root = uf.find(node.id);
      let bucket = buckets.get(root);
      if (!bucket) { bucket = { nodes: [], schools: new Map(), problems: [], reasons: new Set() }; buckets.set(root, bucket); }
      return bucket;
    };
    for (const spec of groupSpecs) for (const node of nodesByModel.get(spec.name)!) {
      const bucket = bucketOf(node);
      bucket.nodes.push(node);
      ownEvidence(bucket, node);
      evidence(bucket, node, spec);
    }
    for (const { node, text } of missing) { const bucket = bucketOf(node); bucket.reasons.add("missing-record"); bucket.problems.push(text); }

    const owners = new Map<string, Owner>();
    for (const bucket of buckets.values()) {
      let owner: Owner;
      if (bucket.schools.size > 1) bucket.reasons.add("two-or-more-schools");
      if (bucket.schools.size === 0 && bucket.reasons.size === 0 && bucket.nodes.every((n) => specByName.get(n.model)!.mayStayEmpty)) owner = { status: "empty" };
      else {
        if (bucket.schools.size === 0) bucket.reasons.add("no-evidence");
        const [school] = bucket.schools.keys();
        if (bucket.reasons.size === 0 && group === "academic" && !snapshot.workspaces.has(school)) bucket.reasons.add("school-has-no-workspace");
        owner = bucket.reasons.size === 0 ? { status: "certain", school } : { status: "uncertain" };
      }
      for (const node of bucket.nodes) owners.set(node.id, owner);
      record(group, bucket, owner);
    }
    return owners;
  };

  const plan: OwnershipPlan = { fills: { academic: [], ai: [], buddy: [] }, uncertain: [], counts: { academic: {}, ai: {}, buddy: {} } };
  const fillIndex = new Map<string, Fill>();
  const count = (group: Group, model: string) => (plan.counts[group][model] ??= { rows: 0, owned: 0, fill: 0, uncertain: 0, empty: 0 });
  const fill = (group: Group, model: string, school: string, key: string[]) => {
    const name = `${group}\u0000${model}\u0000${school}`;
    let entry = fillIndex.get(name);
    if (!entry) { entry = { model, institutionId: school, keys: [] }; fillIndex.set(name, entry); plan.fills[group].push(entry); }
    entry.keys.push(key);
  };
  function record(group: Group, bucket: Bucket, owner: Owner) {
    for (const node of bucket.nodes) {
      const counts = count(group, node.model);
      counts.rows++;
      if (owner.status === "uncertain") counts.uncertain++;
      else if (owner.status === "empty") counts.empty++;
      else if (blank(node.row.institutionId)) { counts.fill++; fill(group, node.model, owner.school, node.key); }
      else counts.owned++;
    }
    if (owner.status === "uncertain") {
      plan.uncertain.push({
        group,
        reasons: [...bucket.reasons],
        schools: Object.fromEntries(bucket.schools),
        problems: bucket.problems,
        records: bucket.nodes.map((n) => ({ model: n.model, key: n.key })),
      });
    }
  }

  for (const spec of specs) count(spec.group, spec.name);
  const academic = solve("academic", userEvidence);
  solve("ai", (bucket, node, spec) => {
    userEvidence(bucket, node, spec);
    for (const link of spec.links) {
      if (specByName.get(link.target)?.group !== "academic") continue;
      const values = link.columns.map((c) => node.row[c.field]);
      if (values.some(blank)) continue;
      const target = lookup(link.target, link.targetColumns.map((c) => c.field), values);
      const at = `${label(node)}.${link.columns.map((c) => c.field).join(",")}`;
      if (!target) {
        if (!link.optional) { bucket.reasons.add("missing-record"); bucket.problems.push(`${at}: ${link.target} ${values.join(",")} not found`); }
        continue;
      }
      const owner = academic.get(target.id)!;
      if (owner.status === "certain") addSchool(bucket, owner.school, `${at} -> ${label(target)}`);
      else { bucket.reasons.add("depends-on-uncertain"); bucket.problems.push(`${at} -> ${label(target)}, whose owner is uncertain`); }
    }
  });

  count("buddy", BUDDY);
  for (const listing of snapshot.buddy) {
    const node: Node = { id: listing.id, model: BUDDY, key: [listing.id], row: { ...listing } };
    const bucket: Bucket = { nodes: [node], schools: new Map(), problems: [], reasons: new Set() };
    ownEvidence(bucket, node);
    const school = snapshot.memberships.get(listing.creatorId);
    if (school) addSchool(bucket, school, `${label(node)}.creatorId: user ${listing.creatorId}`);
    else { bucket.reasons.add("user-without-membership"); bucket.problems.push(`${label(node)}.creatorId: user ${listing.creatorId} has no membership`); }
    if (bucket.schools.size > 1) bucket.reasons.add("two-or-more-schools");
    const [only] = bucket.schools.keys();
    record("buddy", bucket, bucket.reasons.size ? { status: "uncertain" } : { status: "certain", school: only });
  }
  return plan;
}

/** The uncertain groups that stop `--apply` for these groups. */
export function blockingGroups(plan: OwnershipPlan, groups: readonly Group[]) {
  return plan.uncertain.filter((u) => groups.includes(u.group));
}
