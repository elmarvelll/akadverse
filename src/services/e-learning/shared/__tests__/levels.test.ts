import { it } from "node:test";
import assert from "node:assert/strict";
import { assertProgrammeLevel, levelsFor, levelsOfProgrammes, readProgrammeYears } from "@/services/e-learning/shared/levels";

it("a programme's levels come from its years", () => {
  assert.deepEqual(levelsFor(1), [100]);
  assert.deepEqual(levelsFor(5), [100, 200, 300, 400, 500]);
  assert.equal(levelsFor(7).at(-1), 700);
  assert.deepEqual(levelsOfProgrammes([{ durationYears: 4 }, { durationYears: 6 }]), [100, 200, 300, 400, 500, 600]);
});

it("refuses a level the programme doesn't have, naming the ones it does", () => {
  const programme = { name: "Computer Science", durationYears: 4 };
  assert.equal(assertProgrammeLevel(programme, 400), 400);
  assert.throws(() => assertProgrammeLevel(programme, 500), /Computer Science runs for 4 years, so choose a level from 100 to 400/);
  assert.throws(() => assertProgrammeLevel(programme, 150), /choose a level/);
});

it("programme years are 1 to 7 whole years", () => {
  assert.equal(readProgrammeYears("5"), 5);
  for (const bad of ["0", "8", "4.5", "", "five"]) assert.throws(() => readProgrammeYears(bad), /from 1 to 7/);
});
