import type { Prisma } from "@/generated/prisma-elearning";
import { elearningDb } from "@/lib/database/elearning";
import { badRequest, conflict } from "@/lib/service-error";
import ownership from "@/services/e-learning/tenancy/ownership.json";

type Row = Record<string, unknown>;
type Metadata = { table: string; keys: string[]; columns: Record<string, string> };
const models = ownership.models as Record<string, Metadata>;
const quote = (value: string) => '"' + value.replaceAll('"', '""') + '"';
export interface AcademicOwnershipManifest { institutionId: string; records: Record<string, Row[]> }

export function parseOwnershipManifest(value: unknown): AcademicOwnershipManifest {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw badRequest("Invalid ownership manifest.");
  const input = value as Record<string, unknown>;
  if (typeof input.institutionId !== "string" || !input.institutionId || input.institutionId.length > 100 || !input.records || typeof input.records !== "object" || Array.isArray(input.records)) throw badRequest("Supply an institution ID and reviewed record selectors.");
  let total = 0;
  for (const [name, selectors] of Object.entries(input.records)) {
    const meta = Object.hasOwn(models, name) ? models[name] : undefined;
    if (!meta || !Array.isArray(selectors) || !selectors.length) throw badRequest("Only supported private academic models may be backfilled.");
    const seen = new Set<string>();
    for (const selector of selectors) {
      if (!selector || typeof selector !== "object" || Array.isArray(selector) || Object.keys(selector).length !== meta.keys.length || meta.keys.some(key => typeof selector[key] !== "string" || !selector[key] || selector[key].length > 100)) throw badRequest("Use complete primary-key selectors in the ownership manifest.");
      const key = JSON.stringify(meta.keys.map(field => selector[field]));
      if (seen.has(key)) throw badRequest("Duplicate ownership selector.");
      seen.add(key); total++;
    }
  }
  if (!total || total > 10000) throw badRequest("Review between 1 and 10,000 academic records per batch.");
  return input as unknown as AcademicOwnershipManifest;
}

const rowKey = (meta: Metadata, row: Row) => JSON.stringify(meta.keys.map(key => row[meta.columns[key]]));
function predicate(meta: Metadata, fields: string[]) { return fields.map((field, i) => `${quote(meta.columns[field])} = $${i + 1}`).join(" AND "); }
async function rowsFor(tx: Prisma.TransactionClient, meta: Metadata, fields: string[], values: unknown[]) {
  return tx.$queryRawUnsafe<Row[]>(`SELECT * FROM ${quote(meta.table)} WHERE ${predicate(meta, fields)}`, ...values);
}

/** Reviewed graph only. Never infers ownership from institution name or email. */
export async function backfillAcademicOwnership(manifest: AcademicOwnershipManifest, apply = false) {
  return elearningDb.$transaction(async tx => {
    // Migration batches must not race academic writes or a readiness change.
    // Dry-runs only read; apply holds these locks until the transaction ends.
    if (apply) await tx.$executeRawUnsafe(`LOCK TABLE "AcademicWorkspace", ${Object.values(models).map(meta => quote(meta.table)).join(", ")} IN SHARE ROW EXCLUSIVE MODE`);
    const workspace = await tx.academicWorkspace.findUnique({ where: { institutionId: manifest.institutionId } });
    if (apply && workspace?.isReady) throw conflict("Disable the academic workspace before an ownership backfill.");
    const selected = new Map<string, Map<string, Row>>();
    let total = 0;
    for (const [name, selectors] of Object.entries(manifest.records)) {
      const meta = models[name];
      const records = new Map<string, Row>();
      for (const selector of selectors) {
        const rows = await rowsFor(tx, meta, meta.keys, meta.keys.map(key => selector[key]));
        if (rows.length !== 1) throw conflict("A reviewed academic record is missing.");
        const row = rows[0];
        if (row.institutionId !== null && row.institutionId !== manifest.institutionId) throw conflict("A reviewed record already belongs to another institution.");
        records.set(rowKey(meta, row), row); total++;
      }
      selected.set(name, records);
    }
    const expectedOwner = (model: string, row: Row) => selected.get(model)?.has(rowKey(models[model], row)) ? manifest.institutionId : row.institutionId;
    for (const reference of ownership.references) {
      const source = models[reference.model], target = models[reference.target];
      for (const row of selected.get(reference.model)?.values() ?? []) {
        const values = reference.fields.map(field => row[source.columns[field]]);
        if (values.some(value => value === null)) continue;
        const targets = await rowsFor(tx, target, reference.references, values);
        if (targets.length !== 1 || expectedOwner(reference.target, targets[0]) !== manifest.institutionId) throw conflict("Ownership manifest omits a related parent or crosses institutional ownership.");
      }
      for (const row of selected.get(reference.target)?.values() ?? []) {
        const values = reference.references.map(field => row[target.columns[field]]);
        const children = await rowsFor(tx, source, reference.fields, values);
        if (children.some(child => expectedOwner(reference.model, child) !== manifest.institutionId)) throw conflict("Ownership manifest omits dependent records or crosses institutional ownership.");
      }
    }
    const users = new Set<string>();
    for (const [name, rows] of selected) for (const row of rows.values()) for (const [field, column] of Object.entries(models[name].columns)) {
      if ((field === "userId" || field.endsWith("UserId")) && typeof row[column] === "string") users.add(row[column] as string);
    }
    if (apply) {
      await tx.academicWorkspace.upsert({ where: { institutionId: manifest.institutionId }, create: { institutionId: manifest.institutionId }, update: {} });
      for (const [name, rows] of selected) {
        const meta = models[name];
        for (const row of rows.values()) {
          const values = meta.keys.map(field => row[meta.columns[field]]);
          await tx.$executeRawUnsafe(`UPDATE ${quote(meta.table)} SET "institutionId" = $${values.length + 1} WHERE ${predicate(meta, meta.keys)}`, ...values, manifest.institutionId);
        }
      }
    }
    return { mode: apply ? "apply" : "dry-run", reviewedRecords: total, models: selected.size, referencedUserIds: [...users] };
  }, { timeout: 60000 });
}
