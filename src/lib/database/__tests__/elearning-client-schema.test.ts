import { it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { Prisma } from "@/generated/prisma-elearning";
import { ELEARNING_PRISMA_SCHEMA_HASH } from "@/generated/elearning-prisma-metadata";

it("generates the E-Learning client from the current authoritative schema", () => {
  const schema = readFileSync("prisma/elearning/schema.prisma", "utf8");
  assert.equal(ELEARNING_PRISMA_SCHEMA_HASH, createHash("sha256").update(schema).digest("hex"));
});

it("reads reusable curricula with nullable programme, session and semester parents", () => {
  const curriculum = Prisma.dmmf.datamodel.models.find(model => model.name === "Curriculum")!;
  for (const name of ["programmeId", "academicSessionId", "semesterId", "programme", "academicSession", "semester"]) {
    const field = curriculum.fields.find(field => field.name === name)!;
    assert.ok(field, `Missing Curriculum.${name}`);
    assert.equal(field.isRequired, false, `Curriculum.${name} cannot be required for a reusable curriculum`);
  }
});
