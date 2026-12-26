// scripts/backfills/academic-ownership.ts
//
//   npm run elearning:ownership                        preview: who owns what, and what is uncertain
//   npm run elearning:ownership -- --only=academic     preview one group (academic, ai or buddy; comma-separated for more)
//   npm run elearning:ownership -- --apply             fill institutionId where it is empty
//   npm run elearning:ownership -- --apply --only=ai   fill one group
//   npm run elearning:ownership -- --undo=.local/ownership/undo-elearning-<time>.json
//   npm run elearning:ownership -- --workspace=<institutionId>   create a school's E-Learning workspace (not ready)
//   npm run elearning:ownership -- --ready=<institutionId>       open it, only when every academic record has a school
//   npm run elearning:ownership -- --not-ready=<institutionId>   close it again
//
// Phase 2 step 2 (todo/phase-2-academic-separation.md §2). Works the owner of every academic, AI
// and Buddy record out from links between records and users' school memberships, and never
// guesses: an uncertain group is listed and nothing in it is written, and --apply refuses while
// any remain in the chosen groups. Output is model names, IDs and counts only; the full list goes
// to .local/ownership/. Prints both database hosts first. For a host that isn't this machine,
// --apply and --undo ask you to type it before anything is written (scripts/admin/guard.ts).
// A school's academic records can only be owned once it has an AcademicWorkspace; --workspace creates
// one for an approved, active Core institution (the preview lists schools without one).

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { askVisible, confirmDatabaseHost, readFlag } from "../admin/guard";
import { GROUPS, type Group } from "@/services/e-learning/tenancy/ownership-model";
import { REASON_TEXT, type OwnershipPlan } from "./services/e-learning/ownership-plan";
import { readUndoFile } from "./services/e-learning/ownership-undo-file";

const OUTPUT = path.resolve(".local/ownership");
const SHOWN = 10;

function hostOf(name: string) {
  const url = process.env[name];
  if (!url) throw new Error(`${name} is not set. Add it to .env (see scripts/local/.env.example).`);
  try { return new URL(url).hostname; } catch { throw new Error(`${name} is not a valid database URL.`); }
}

function parseGroups(value: string | undefined): Group[] {
  if (!value) return [...GROUPS];
  const groups = value.split(",").map((g) => g.trim());
  for (const g of groups) if (!GROUPS.includes(g as Group)) throw new Error(`--only takes ${GROUPS.join(", ")} (comma-separated). Got "${g}".`);
  return groups as Group[];
}

function print(plan: OwnershipPlan, groups: Group[]) {
  for (const group of groups) {
    const models = Object.entries(plan.counts[group]);
    const total = models.reduce((t, [, c]) => ({ rows: t.rows + c.rows, owned: t.owned + c.owned, fill: t.fill + c.fill, uncertain: t.uncertain + c.uncertain, empty: t.empty + c.empty }), { rows: 0, owned: 0, fill: 0, uncertain: 0, empty: 0 });
    console.log(`\n${group}: ${total.rows} records · already owned ${total.owned} · to fill ${total.fill} · uncertain ${total.uncertain}${total.empty ? ` · may stay empty ${total.empty}` : ""}`);
    const bySchool = new Map<string, number>();
    for (const fill of plan.fills[group]) bySchool.set(fill.institutionId, (bySchool.get(fill.institutionId) ?? 0) + fill.keys.length);
    for (const [school, n] of bySchool) console.log(`  fill with ${school}: ${n}`);
    for (const [model, c] of models) if (c.rows) console.log(`  ${model.padEnd(30)} ${String(c.rows).padStart(7)}  owned ${c.owned}  fill ${c.fill}  uncertain ${c.uncertain}${c.empty ? `  empty ${c.empty}` : ""}`);
  }
  const uncertain = plan.uncertain.filter((u) => groups.includes(u.group));
  if (!uncertain.length) { console.log("\nNothing is uncertain."); return; }
  console.log(`\nUncertain groups: ${uncertain.length}. Nothing in these is written.`);
  uncertain.slice(0, SHOWN).forEach((u, i) => {
    const perModel = new Map<string, number>();
    for (const r of u.records) perModel.set(r.model, (perModel.get(r.model) ?? 0) + 1);
    console.log(`\n ${i + 1}. ${u.group} · ${u.records.length} records (${[...perModel].map(([m, n]) => `${m} ${n}`).join(", ")})`);
    for (const reason of u.reasons) console.log(`    - ${REASON_TEXT[reason]}`);
    for (const [school, e] of Object.entries(u.schools)) console.log(`    school ${school}: ${e.count} evidence, e.g. ${e.examples.slice(0, 3).join("; ")}`);
    for (const problem of u.problems.slice(0, 5)) console.log(`    ${problem}`);
    if (u.problems.length > 5) console.log(`    … ${u.problems.length - 5} more problems`);
    console.log(`    records: ${u.records.slice(0, 5).map((r) => `${r.model}[${r.key.join(",")}]`).join(", ")}${u.records.length > 5 ? ` … ${u.records.length - 5} more` : ""}`);
  });
  if (uncertain.length > SHOWN) console.log(`\n … ${uncertain.length - SHOWN} more uncertain groups`);
}

function savePreview(plan: OwnershipPlan, groups: Group[], hosts: object) {
  mkdirSync(OUTPUT, { recursive: true });
  const createdAt = new Date().toISOString();
  const file = path.join(OUTPUT, `preview-${createdAt.replace(/[:.]/g, "-")}.json`);
  const fills = Object.fromEntries(groups.map((g) => [g, plan.fills[g].map((f) => ({ model: f.model, institutionId: f.institutionId, count: f.keys.length }))]));
  const counts = Object.fromEntries(groups.map((g) => [g, plan.counts[g]]));
  writeFileSync(file, JSON.stringify({ createdAt, hosts, groups, counts, fills, uncertain: plan.uncertain.filter((u) => groups.includes(u.group)) }, null, 2) + "\n");
  return path.relative(process.cwd(), file);
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const undoPath = readFlag(args, "undo");
  const groups = parseGroups(readFlag(args, "only"));
  const workspace = readFlag(args, "workspace");
  const ready = readFlag(args, "ready");
  const notReady = readFlag(args, "not-ready");
  if ([apply, undoPath, workspace, ready, notReady].filter(Boolean).length > 1) throw new Error("Use one of --apply, --undo, --workspace, --ready or --not-ready at a time.");
  for (const flag of ["workspace", "ready", "not-ready"]) {
    if (args.some((a) => a === `--${flag}` || a === `--${flag}=`) && !readFlag(args, flag)) throw new Error(`--${flag} takes a Core institution ID, e.g. --${flag}=cm1abc…`);
  }
  const hosts = { core: hostOf("DATABASE_URL"), elearning: hostOf("ELEARNING_DATABASE_URL") };
  console.log(`Core database: ${hosts.core}\nE-Learning database: ${hosts.elearning}`);
  const interactive = Boolean(process.stdin.isTTY);

  if (undoPath) {
    const file = readUndoFile(undoPath);
    const host = hosts[file.database];
    if (file.host !== host) throw new Error(`That undo file is for ${file.host}, but the ${file.database} database here is ${host}. Nothing was changed.`);
    const planned = file.entries.reduce((n, e) => n + e.keys.length, 0);
    console.log(`Will empty institutionId again on ${planned} ${file.database} records (${file.groups.join(", ")}), where they still hold the school that apply set.`);
    await confirmDatabaseHost(host, askVisible, interactive, file.database === "core" ? "DATABASE_URL" : "ELEARNING_DATABASE_URL");
    const { undoOwnership } = await import("./services/e-learning/ownership-db");
    databaseLoaded = true;
    const result = await undoOwnership(file);
    console.log(`Emptied ${result.cleared} of ${result.planned}.${result.cleared < result.planned ? " The rest were deleted or changed since." : ""}`);
    return;
  }

  if (workspace) {
    console.log(`Will create the E-Learning workspace for institution ${workspace} (not ready).`);
    await confirmDatabaseHost(hosts.elearning, askVisible, interactive, "ELEARNING_DATABASE_URL");
    const { createWorkspace } = await import("./services/e-learning/ownership-db");
    databaseLoaded = true;
    const result = await createWorkspace(workspace);
    console.log(result.created ? "Workspace created. Run the preview again." : "That school already has a workspace. Nothing was changed.");
    return;
  }

  if (ready || notReady) {
    const institutionId = (ready ?? notReady)!;
    console.log(`Will ${ready ? "open" : "close"} the E-Learning workspace of institution ${institutionId}.`);
    await confirmDatabaseHost(hosts.elearning, askVisible, interactive, "ELEARNING_DATABASE_URL");
    const { setWorkspaceReady } = await import("./services/e-learning/ownership-db");
    databaseLoaded = true;
    const result = await setWorkspaceReady(institutionId, Boolean(ready));
    console.log(result.changed ? `Workspace ${ready ? "opened" : "closed"}.` : `It was already ${ready ? "open" : "closed"}. Nothing was changed.`);
    return;
  }

  if (apply) {
    // Apply always locks Core memberships; E-Learning only for academic or AI.
    console.log(`Will fill institutionId for: ${groups.join(", ")}.`);
    await confirmDatabaseHost(hosts.core, askVisible, interactive);
    if (groups.some((g) => g !== "buddy") && hosts.elearning !== hosts.core) await confirmDatabaseHost(hosts.elearning, askVisible, interactive, "ELEARNING_DATABASE_URL");
  }
  // Imported after the host check, so the database clients never load for a refused target.
  const { applyOwnership, previewOwnership, OwnershipRefused } = await import("./services/e-learning/ownership-db");
  databaseLoaded = true;
  if (!apply) {
    const plan = await previewOwnership();
    print(plan, groups);
    console.log(`\nFull list: ${savePreview(plan, groups, hosts)}\nPreview only: nothing was written. Add --apply to fill.`);
    return;
  }
  try {
    const result = await applyOwnership(groups, hosts, OUTPUT);
    print(result.plan, groups);
    console.log(`\nFilled: ${groups.map((g) => `${g} ${result.filled[g]}`).join(", ")}.`);
    for (const file of result.undoFiles) console.log(`Undo file: ${path.relative(process.cwd(), file)}  (npm run elearning:ownership -- --undo=<that file>)`);
    if (!result.undoFiles.length) console.log("Nothing needed filling.");
  } catch (error) {
    if (error instanceof OwnershipRefused) {
      print(error.plan, groups);
      console.log(`\nFull list: ${savePreview(error.plan, groups, hosts)}`);
    }
    throw error;
  }
}

let databaseLoaded = false;
main()
  .catch((error) => { console.error(`\n${error instanceof Error ? error.message : error}`); process.exitCode = 1; })
  .finally(async () => {
    if (!databaseLoaded) return;
    await Promise.all([(await import("@/lib/database/prisma")).prisma.$disconnect(), (await import("@/lib/database/elearning")).elearningDb.$disconnect()]);
  });
