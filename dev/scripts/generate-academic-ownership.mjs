// Rebuild the checked-in allowlist after schema changes and Prisma generation.
// SQL patches remain separately reviewed; this command never touches a database.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const requireFromRoot = createRequire(new URL("../../package.json", import.meta.url));
const { Prisma } = requireFromRoot("./src/generated/prisma-elearning");
const allModels = Prisma.dmmf.datamodel.models;
const privateModels = allModels.filter(model => model.name !== "AcademicWorkspace" && model.fields.some(field => field.name === "institutionId"));
const names = new Set(privateModels.map(model => model.name));
const relations = model => model.fields.filter(field => field.kind === "object").map(field => ({ name: field.name, type: field.type, list: field.isList, required: field.isRequired, from: field.relationFromFields, to: field.relationToFields }));
const models = Object.fromEntries(privateModels.map(model => [model.name, {
  table: model.dbName ?? model.name,
  keys: model.primaryKey?.fields ?? model.fields.filter(field => field.isId).map(field => field.name),
  columns: Object.fromEntries(model.fields.filter(field => field.kind !== "object").map(field => [field.name, field.dbName ?? field.name])),
  relations: relations(model),
}]));
const references = privateModels.flatMap(model => relations(model).filter(relation => names.has(relation.type) && relation.from.length).map(relation => ({ model: model.name, table: models[model.name].table, fields: relation.from, target: relation.type, targetTable: models[relation.type].table, references: relation.to })));
const sharedRelations = Object.fromEntries(allModels.filter(model => model.name.startsWith("CCMAS")).map(model => [model.name, relations(model)]));
writeFileSync(fileURLToPath(new URL("../../src/services/e-learning/tenancy/ownership.json", import.meta.url)), JSON.stringify({ models, references, sharedRelations }, null, 2) + "\n");
console.log(`Academic ownership metadata: ${privateModels.length} private models and ${references.length} tenant relations. No database writes.`);
