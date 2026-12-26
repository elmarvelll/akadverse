// scripts/backfills/services/e-learning/ownership-db.ts
//
// Database side of `npm run elearning:ownership`: loads the snapshot the planner needs, and applies
// or undoes a plan. Apply runs in one transaction per database:
//   Core:       locks InstitutionMembership and BuddyListing against writes (so the evidence can't
//               change underneath), and fills Buddy listings;
//   E-Learning: locks every owned table and AcademicWorkspace, then works the plan out again.
// It refuses if anything in the chosen groups is uncertain, fills institutionId only where it is
// still empty, and saves an undo file of every ID it filled.

import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Prisma as ElearningPrisma } from "@/generated/prisma-elearning";
import { elearningDb } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { buildElearningModels, quote, type Group, type ModelSpec } from "@/services/e-learning/tenancy/ownership-model";
import { blockingGroups, planOwnership, type BuddyRow, type Fill, type OwnershipPlan, type Row, type Snapshot } from "./ownership-plan";
import type { UndoFile } from "./ownership-undo-file";

type ElearningTx = ElearningPrisma.TransactionClient;
type Reader = { $queryRawUnsafe<T = unknown>(query: string, ...values: unknown[]): Promise<T> };

/** Tests only: keeps the snapshot to their own records, since other test files leave rows behind. */
export type Include = (model: string, row: Row) => boolean;
export interface OwnershipOptions { specs?: ModelSpec[]; include?: Include }

const TX = { timeout: 10 * 60_000, maxWait: 30_000 };
const CHUNK = 5000;
const BUDDY = { model: "BuddyListing", table: "BuddyListing", keys: [{ field: "id", column: "id" }] };

export class OwnershipRefused extends Error {
  constructor(message: string, readonly plan: OwnershipPlan) { super(message); }
}

async function loadElearningRows(db: Reader, specs: ModelSpec[], include?: Include) {
  const rows = new Map<string, Row[]>();
  for (const spec of specs) {
    const columns = new Map<string, string>([["institutionId", "institutionId"]]);
    for (const c of [...spec.keys, ...spec.links.flatMap((l) => l.columns), ...spec.users]) columns.set(c.field, c.column);
    const select = [...columns].map(([field, column]) => `${quote(column)} AS ${quote(field)}`).join(", ");
    const found = await db.$queryRawUnsafe<Row[]>(`SELECT ${select} FROM ${quote(spec.table)}`);
    rows.set(spec.name, include ? found.filter((row) => include(spec.name, row)) : found);
  }
  return rows;
}

async function loadCore(db: Reader, include?: Include) {
  const memberships = await db.$queryRawUnsafe<{ userId: string; institutionId: string }[]>(`SELECT "userId", "institutionId" FROM "InstitutionMembership"`);
  const buddy = await db.$queryRawUnsafe<BuddyRow[]>(`SELECT "id", "creatorId", "institutionId" FROM "BuddyListing"`);
  return {
    memberships: new Map(memberships.map((m) => [m.userId, m.institutionId])),
    buddy: include ? buddy.filter((row) => include(BUDDY.model, row as unknown as Row)) : buddy,
  };
}

async function loadWorkspaces(db: Reader) {
  const rows = await db.$queryRawUnsafe<{ institutionId: string }[]>(`SELECT "institutionId" FROM "AcademicWorkspace"`);
  return new Set(rows.map((r) => r.institutionId));
}

/** Reads both databases and works out the plan. Writes nothing. */
export async function previewOwnership(options: OwnershipOptions = {}): Promise<OwnershipPlan> {
  const specs = options.specs ?? buildElearningModels();
  const core = await loadCore(prisma, options.include);
  const snapshot: Snapshot = { ...core, rows: await loadElearningRows(elearningDb, specs, options.include), workspaces: await loadWorkspaces(elearningDb) };
  return planOwnership(specs, snapshot);
}

// ---------------------------------------------------------------------------------------------
// Undo files

function writePendingUndo(dir: string, file: Omit<UndoFile, "kind" | "version">) {
  mkdirSync(dir, { recursive: true });
  const name = path.join(dir, `undo-${file.database}-${file.createdAt.replace(/[:.]/g, "-")}.json`);
  writeFileSync(`${name}.pending`, JSON.stringify({ kind: "akadverse-ownership-undo", version: 1, ...file }, null, 2) + "\n");
  // Renamed only after the transaction commits, so a file without ".pending" always describes a real change.
  return { pending: `${name}.pending`, final: name };
}

// ---------------------------------------------------------------------------------------------
// Writes

type Target = { table: string; keys: { column: string }[] };

// Sets institutionId for these keys, only where it currently equals `where` (null: still empty).
async function setOwner(db: { $executeRawUnsafe(query: string, ...values: unknown[]): Promise<number> }, target: Target, to: string | null, where: string | null, keys: string[][]) {
  let changed = 0;
  for (let i = 0; i < keys.length; i += CHUNK) {
    const chunk = keys.slice(i, i + CHUNK);
    const columns = target.keys.map((k) => quote(k.column));
    const arrays = target.keys.map((_, n) => chunk.map((key) => key[n]));
    const guard = where === null ? `"institutionId" IS NULL` : `"institutionId" = $${arrays.length + 2}`;
    const match = columns.length === 1
      ? `${columns[0]} = ANY($2::text[])`
      : `(${columns.join(", ")}) IN (SELECT * FROM unnest(${arrays.map((_, n) => `$${n + 2}::text[]`).join(", ")}))`;
    const sql = `UPDATE ${quote(target.table)} SET "institutionId" = $1 WHERE ${guard} AND ${match}`;
    changed += await db.$executeRawUnsafe(sql, to, ...arrays, ...(where === null ? [] : [where]));
  }
  return changed;
}

async function writeFills(db: Parameters<typeof setOwner>[0], targets: Map<string, Target>, fills: Fill[]) {
  let total = 0;
  for (const fill of fills) {
    const target = targets.get(fill.model)!;
    const changed = await setOwner(db, target, fill.institutionId, null, fill.keys);
    // The tables are locked, so every planned row must still be empty. Anything else rolls back.
    if (changed !== fill.keys.length) throw new Error(`${fill.model}: expected to fill ${fill.keys.length} rows, filled ${changed}; rolled back.`);
    total += changed;
  }
  return total;
}

export interface ApplyResult { plan: OwnershipPlan; filled: Record<Group, number>; undoFiles: string[] }

export async function applyOwnership(
  groups: readonly Group[],
  hosts: { core: string; elearning: string },
  undoDir: string,
  options: OwnershipOptions = {},
): Promise<ApplyResult> {
  const specs = options.specs ?? buildElearningModels();
  const targets = new Map<string, Target>(specs.map((s) => [s.name, s]));
  const elearningGroups = groups.filter((g): g is "academic" | "ai" => g !== "buddy");
  const filled: Record<Group, number> = { academic: 0, ai: 0, buddy: 0 };
  const undoFiles: string[] = [];
  let plan!: OwnershipPlan;
  const createdAt = new Date().toISOString();
  const pendingRenames: { pending: string; final: string }[] = [];

  const commit = () => { for (const undo of pendingRenames.splice(0)) { renameSync(undo.pending, undo.final); undoFiles.push(undo.final); } };

  try {
    await prisma.$transaction(async (core) => {
      await core.$executeRawUnsafe(`LOCK TABLE "InstitutionMembership", "BuddyListing" IN SHARE ROW EXCLUSIVE MODE`);
      const coreData = await loadCore(core, options.include);

      const decide = (snapshot: Snapshot) => {
        plan = planOwnership(specs, snapshot);
        const blocking = blockingGroups(plan, groups);
        if (blocking.length) throw new OwnershipRefused(`Refused: ${blocking.length} uncertain group(s) in ${[...new Set(blocking.map((b) => b.group))].join(", ")}. Nothing was written.`, plan);
      };

      if (elearningGroups.length) {
        await elearningDb.$transaction(async (tx: ElearningTx) => {
          const tables = ["AcademicWorkspace", ...specs.map((s) => s.table)].map(quote).join(", ");
          await tx.$executeRawUnsafe(`LOCK TABLE ${tables} IN SHARE ROW EXCLUSIVE MODE`);
          decide({ ...coreData, rows: await loadElearningRows(tx, specs, options.include), workspaces: await loadWorkspaces(tx) });
          const fills = elearningGroups.flatMap((g) => plan.fills[g]);
          if (!fills.length) return;
          pendingRenames.push(writePendingUndo(undoDir, { database: "elearning", host: hosts.elearning, createdAt, groups: elearningGroups, entries: fills }));
          for (const g of elearningGroups) filled[g] = await writeFills(tx, targets, plan.fills[g]);
        }, TX);
        // E-Learning has committed: its undo file is now real.
        commit();
      }

      if (groups.includes("buddy")) {
        if (!elearningGroups.length) decide({ ...coreData, rows: new Map(), workspaces: new Set() });
        const fills = plan.fills.buddy;
        if (fills.length) {
          pendingRenames.push(writePendingUndo(undoDir, { database: "core", host: hosts.core, createdAt, groups: ["buddy"], entries: fills }));
          filled.buddy = await writeFills(core, new Map([[BUDDY.model, BUDDY]]), fills);
        }
      }
    }, TX);
    commit();
  } finally {
    // Whatever didn't commit leaves no undo file behind.
    for (const undo of pendingRenames.splice(0)) rmSync(undo.pending, { force: true });
  }
  return { plan, filled, undoFiles };
}

/** Empties institutionId again for exactly the rows an apply filled, where they still hold that school. */
export async function undoOwnership(file: UndoFile, options: OwnershipOptions = {}) {
  const specs = options.specs ?? buildElearningModels();
  const targets = new Map<string, Target>(file.database === "core" ? [[BUDDY.model, BUDDY]] : specs.map((s) => [s.name, s]));
  for (const entry of file.entries) if (!targets.has(entry.model)) throw new Error(`The undo file names ${entry.model}, which has no owner in this database.`);
  const run = async (db: Parameters<typeof setOwner>[0] & Reader, lock: string) => {
    await db.$executeRawUnsafe(`LOCK TABLE ${lock} IN SHARE ROW EXCLUSIVE MODE`);
    let cleared = 0;
    for (const entry of file.entries) cleared += await setOwner(db, targets.get(entry.model)!, null, entry.institutionId, entry.keys);
    return cleared;
  };
  const planned = file.entries.reduce((sum, e) => sum + e.keys.length, 0);
  const cleared = file.database === "core"
    ? await prisma.$transaction((core) => run(core, `"BuddyListing"`), TX)
    : await elearningDb.$transaction((tx: ElearningTx) => run(tx, specs.map((s) => quote(s.table)).join(", ")), TX);
  return { planned, cleared };
}

/**
 * Creates a school's AcademicWorkspace, not ready, so its academic records can be given an owner (the owner
 * foreign key needs it). Core must hold the school, approved and active. Running it again changes nothing.
 */
export async function createWorkspace(institutionId: string) {
  const school = await prisma.institution.findUnique({ where: { id: institutionId }, select: { isApproved: true, isActive: true } });
  if (!school) throw new Error(`There's no institution ${institutionId} in the Core database. Check the ID and try again.`);
  if (!school.isApproved || !school.isActive) throw new Error(`Institution ${institutionId} must be approved and active before it gets an E-Learning workspace.`);
  const existing = await elearningDb.academicWorkspace.findUnique({ where: { institutionId }, select: { institutionId: true } });
  if (existing) return { created: false };
  await elearningDb.academicWorkspace.create({ data: { institutionId } });
  return { created: true };
}

/**
 * Opens a school's E-Learning workspace (isReady), only when every academic record has its school: the
 * academic columns are required (20261224_academic_owner_required.sql) and none is empty. `ready: false`
 * closes it again. Running it twice changes nothing.
 */
export async function setWorkspaceReady(institutionId: string, ready: boolean, specs: ModelSpec[] = buildElearningModels()) {
  const workspace = await elearningDb.academicWorkspace.findUnique({ where: { institutionId }, select: { isReady: true } });
  if (!workspace) throw new Error(`Institution ${institutionId} has no E-Learning workspace. Create it first with --workspace=${institutionId}.`);
  if (ready) {
    const school = await prisma.institution.findUnique({ where: { id: institutionId }, select: { isApproved: true, isActive: true } });
    if (!school?.isApproved || !school.isActive) throw new Error(`Institution ${institutionId} must be approved and active in Core before its workspace opens.`);
    const academic = specs.filter((s) => s.group === "academic");
    const optional = await elearningDb.$queryRawUnsafe<{ table: string }[]>(
      `SELECT table_name AS "table" FROM information_schema.columns WHERE table_schema = current_schema() AND column_name = 'institutionId' AND is_nullable = 'YES' AND table_name = ANY($1)`,
      academic.map((s) => s.table),
    );
    if (optional.length) throw new Error(`The academic tables don't require a school yet (${optional.map((o) => o.table).join(", ")}). Apply prisma/elearning/patches/20261224_academic_owner_required.sql first.`);
    for (const spec of academic) {
      const [{ count }] = await elearningDb.$queryRawUnsafe<{ count: bigint }[]>(`SELECT count(*) AS count FROM ${quote(spec.table)} WHERE "institutionId" IS NULL`);
      if (Number(count) > 0) throw new Error(`${spec.name} has ${count} records with no school. Run the ownership command with --apply first.`);
    }
  }
  if (workspace.isReady === ready) return { changed: false };
  await elearningDb.academicWorkspace.update({ where: { institutionId }, data: { isReady: ready } });
  return { changed: true };
}
