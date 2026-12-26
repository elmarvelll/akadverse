import ownership from "./ownership.json";
import { forbidden, notFound } from "@/lib/service-error";

type ObjectValue = Record<string, unknown>;
const record = (value: unknown): value is ObjectValue => !!value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);
export const OWNED_MODELS = Object.keys(ownership.models);
const sharedModels = new Set(["CCMASDocument", "CCMASImportBatch", "CCMASDiscipline", "CCMASProgramme", "CCMASCourse", "CCMASProgrammeCourse"]);
const readOperations = new Set(["findUnique", "findUniqueOrThrow", "findFirst", "findFirstOrThrow", "findMany", "count", "aggregate", "groupBy"]);
const allowedOperations = new Set([...readOperations, "create", "createMany", "createManyAndReturn", "update", "updateMany", "updateManyAndReturn", "upsert", "delete", "deleteMany"]);
// The reviewed academic and AI models (scripts/backfills/generate-academic-ownership.mjs).
const metadata = ownership.models as Record<string, { group: "academic" | "ai"; ownerRequired: boolean; relations: { name: string; type: string; list: boolean; required?: boolean }[] }>;
// Models whose institutionId may still be empty (AI until phase 2 step 17). Prisma refuses a null filter on a
// required column, so `every` only adds that branch where it can match.
const optionalOwner = new Set(Object.entries(metadata).filter(([, meta]) => !meta.ownerRequired).map(([name]) => name));

function assertSharedQuery(model: string, value: unknown): void {
  if (Array.isArray(value)) { value.forEach(item => assertSharedQuery(model, item)); return; }
  if (!record(value)) return;
  const relations = (ownership.sharedRelations as Record<string, { name: string; type: string }[]>)[model] ?? [];
  for (const [key, nested] of Object.entries(value)) {
    const relation = relations.find(item => item.name === key);
    if (relation && metadata[relation.type]) throw forbidden("Shared references cannot expose institutional records.");
    assertSharedQuery(relation?.type ?? model, nested);
  }
}

// Naming another school is treated like asking for one of its records: not found.
function assertOwner(value: unknown, institutionId: string) {
  if (value !== undefined && value !== institutionId) throw notFound();
}

function mapValues(value: unknown, fn: (item: ObjectValue) => ObjectValue): unknown {
  if (Array.isArray(value)) return value.map(item => { if (!record(item)) throw forbidden("Invalid nested academic write."); return fn(item); });
  if (!record(value)) throw forbidden("Invalid nested academic write.");
  return fn(value);
}

function whereFor(model: string, value: unknown, institutionId: string, bindOwner = true): ObjectValue {
  const where = record(value) ? { ...value } : {};
  if ("institutionId" in where) assertOwner(where.institutionId, institutionId);
  for (const logical of ["AND", "OR", "NOT"]) if (where[logical]) {
    where[logical] = mapValues(where[logical], item => whereFor(model, item, institutionId, false));
  }
  for (const relation of metadata[model]?.relations ?? []) {
    const input = where[relation.name];
    if (!record(input)) continue;
    if (!metadata[relation.type]) {
      if (!sharedModels.has(relation.type)) throw forbidden("This relation isn't available through the school's database client.");
      assertSharedQuery(relation.type, input); continue;
    }
    if (relation.list) {
      const scoped: ObjectValue = { ...input };
      for (const quantifier of ["some", "none"]) if (input[quantifier]) scoped[quantifier] = whereFor(relation.type, input[quantifier], institutionId);
      if (input.every) scoped.every = { OR: [{ institutionId: { not: institutionId } }, ...(optionalOwner.has(relation.type) ? [{ institutionId: null }] : []), whereFor(relation.type, input.every, institutionId)] };
      where[relation.name] = scoped;
    } else {
      const scoped: ObjectValue = { ...input };
      if ("is" in input || "isNot" in input) {
        for (const key of ["is", "isNot"]) if (input[key] !== undefined && input[key] !== null) scoped[key] = whereFor(relation.type, input[key], institutionId);
        where[relation.name] = scoped;
      } else where[relation.name] = whereFor(relation.type, input, institutionId);
    }
  }
  return bindOwner ? { ...where, institutionId } : where;
}

function dataFor(model: string, value: ObjectValue, institutionId: string): ObjectValue {
  if (!record(value)) throw forbidden("Invalid academic write data.");
  assertOwner(value.institutionId, institutionId);
  const result: ObjectValue = { ...value, institutionId };
  for (const relation of metadata[model]?.relations ?? []) {
    const nested = result[relation.name];
    if (!record(nested)) continue;
    if (!metadata[relation.type]) {
      if (!sharedModels.has(relation.type)) throw forbidden("This relation isn't available through the school's database client.");
      // Shared reference records can be linked but must never be mutated by tenants.
      if (Object.keys(nested).some(key => key !== "connect" && key !== "disconnect")) throw forbidden("Shared academic reference data is read-only.");
      continue;
    }
    const operations: ObjectValue = {};
    for (const [operation, input] of Object.entries(nested)) {
      if (operation === "create" || operation === "createMany") {
        operations[operation] = operation === "createMany" && record(input)
          ? { ...input, data: mapValues(input.data, item => dataFor(relation.type, item, institutionId)) }
          : mapValues(input, item => dataFor(relation.type, item, institutionId));
      } else if (operation === "connect" || operation === "set" || operation === "delete" || operation === "disconnect") {
        // A boolean to-one disconnect/delete is already bound to the scoped parent.
        operations[operation] = typeof input === "boolean" ? (input ? whereFor(relation.type, {}, institutionId) : false) : mapValues(input, item => whereFor(relation.type, item, institutionId));
      } else if (operation === "update" || operation === "updateMany") {
        operations[operation] = mapValues(input, item => "data" in item
          ? { ...item, where: whereFor(relation.type, item.where, institutionId), data: dataFor(relation.type, item.data as ObjectValue, institutionId) }
          : { where: { institutionId }, data: dataFor(relation.type, item, institutionId) });
      } else if (operation === "deleteMany") {
        operations[operation] = mapValues(input, item => whereFor(relation.type, item, institutionId));
      } else if (operation === "upsert" || operation === "connectOrCreate") {
        operations[operation] = mapValues(input, item => ({ ...item, where: whereFor(relation.type, item.where, institutionId),
          create: dataFor(relation.type, item.create as ObjectValue, institutionId),
          ...(operation === "upsert" ? { update: dataFor(relation.type, item.update as ObjectValue, institutionId) } : {}) }));
      } else throw forbidden("Unsupported nested academic operation.");
    }
    result[relation.name] = operations;
  }
  return result;
}

function selectionFor(model: string, selection: unknown, institutionId: string): unknown {
  if (!record(selection)) return selection;
  const result = { ...selection };
  for (const relation of metadata[model]?.relations ?? []) {
    const input = result[relation.name];
    if (!input) continue;
    if (!metadata[relation.type]) {
      if (!sharedModels.has(relation.type)) throw forbidden("This relation isn't available through the school's database client.");
      assertSharedQuery(relation.type, input); continue;
    }
    const nested = record(input) ? { ...input } : {};
    // Required academic to-one relations are protected by tenant-qualified FKs; Prisma can't filter a required
    // to-one include. Optional and list relations are filtered. Required to-one links that involve an AI model
    // have no such key: the ownership guard gives a new AI record its parent's school, and the ownership
    // command gives linked records one school, so they agree by construction.
    if (relation.list || !relation.required) nested.where = whereFor(relation.type, nested.where, institutionId);
    if (nested.include) nested.include = selectionFor(relation.type, nested.include, institutionId);
    if (nested.select) nested.select = selectionFor(relation.type, nested.select, institutionId);
    result[relation.name] = nested;
  }
  if (result._count) {
    const counts: ObjectValue = record(result._count) && record(result._count.select) ? { ...result._count.select } : {};
    if (result._count === true) for (const relation of metadata[model]?.relations ?? []) if (relation.list && (metadata[relation.type] || sharedModels.has(relation.type))) counts[relation.name] = true;
    for (const relation of metadata[model]?.relations ?? []) if (counts[relation.name]) {
      if (!metadata[relation.type]) {
        if (!sharedModels.has(relation.type)) throw forbidden("This relation isn't available through the school's database client.");
        assertSharedQuery(relation.type, counts[relation.name]); continue;
      }
      const selectedCount = counts[relation.name];
      const input = record(selectedCount) ? selectedCount : {};
      counts[relation.name] = { ...input, where: whereFor(relation.type, input.where, institutionId) };
    }
    result._count = { select: counts };
  }
  return result;
}

export function scopeAcademicQuery(model: string | undefined, operation: string, args: unknown, institutionId: string): ObjectValue {
  if (!institutionId || institutionId.length > 100 || !model || !allowedOperations.has(operation)) throw forbidden("Raw or unsupported academic database access is not allowed.");
  if (sharedModels.has(model)) {
    if (!readOperations.has(operation)) throw forbidden("Shared academic reference data is read-only.");
    assertSharedQuery(model, args);
    return record(args) ? args : {};
  }
  // Workspace administration and unreviewed models remain unavailable here.
  if (!Object.hasOwn(metadata, model)) throw forbidden("This academic feature is not enabled for tenant access.");
  const result = record(args) ? { ...args } : {};
  if (!["create", "createMany", "createManyAndReturn"].includes(operation)) result.where = whereFor(model, result.where, institutionId);
  if ("data" in result) result.data = mapValues(result.data, value => dataFor(model, value, institutionId));
  if (operation === "upsert") {
    result.create = dataFor(model, result.create as ObjectValue, institutionId);
    result.update = dataFor(model, result.update as ObjectValue, institutionId);
  }
  if (result.include) result.include = selectionFor(model, result.include, institutionId);
  if (result.select) result.select = selectionFor(model, result.select, institutionId);
  return result;
}

export const rawOperations = new Set(["$queryRaw", "$executeRaw"]);

/**
 * Raw SQL on a school's client runs only when the statement filters on that school, written as
 * `"institutionId" = ${institutionId}` (phase 2 plan, section 6). Prisma passes a tagged template as
 * [strings, ...values] and a Prisma.sql object as { strings, values }; anything else is refused.
 */
export function assertRawScoped(args: unknown, institutionId: string) {
  let strings: readonly unknown[] = [];
  let values: readonly unknown[] = [];
  if (Array.isArray(args) && Array.isArray(args[0])) {
    strings = args[0];
    values = args.slice(1);
  } else if (record(args) && Array.isArray(args.strings) && Array.isArray(args.values)) {
    strings = args.strings;
    values = args.values;
  }
  // Statements that read no table may run as is: a transaction-scoped advisory lock on one key, and setting the
  // transaction's search path (for the vector extension).
  const text = strings.map((part) => (typeof part === "string" ? part : "")).join("?");
  if (values.length === 1 && /^\s*SELECT\s+pg_advisory_xact_lock\((hashtext\(\?\)|hashtextextended\(\?,\s*0\))\)(::text)?\s*$/i.test(text)) return;
  if (values.length === 0 && /^\s*SET\s+LOCAL\s+search_path\s*=\s*[\w\s,]+$/i.test(text)) return;
  const filtered = values.some((value, i) => value === institutionId && typeof strings[i] === "string" && /"institutionId"\s*=\s*$/.test(strings[i] as string));
  if (!filtered) throw forbidden("Raw or unsupported academic database access is not allowed.");
}
