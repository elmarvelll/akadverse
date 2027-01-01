// src/services/e-learning/shared/levels.ts
//
// Levels come from how many years a programme takes (roles plan, phase 7): a 5-year programme has 100 to 500 Level.
// DAPU sets the years (1 to 7); every level list and level check uses these helpers instead of a fixed list.

import { badRequest } from "@/lib/service-error";

export const MIN_PROGRAMME_YEARS = 1;
export const MAX_PROGRAMME_YEARS = 7;

/** 100, 200, … up to years × 100. */
export function levelsFor(durationYears: number): number[] {
  const years = Math.min(MAX_PROGRAMME_YEARS, Math.max(MIN_PROGRAMME_YEARS, Math.trunc(durationYears) || MIN_PROGRAMME_YEARS));
  return Array.from({ length: years }, (_, index) => (index + 1) * 100);
}

/** Every level any of these programmes has, in order. */
export function levelsOfProgrammes(programmes: { durationYears: number }[]): number[] {
  return levelsFor(Math.max(MIN_PROGRAMME_YEARS, ...programmes.map((programme) => programme.durationYears)));
}

export const levelOptions = (levels: number[]) => levels.map((level) => ({ value: level, label: `${level} Level` }));

/** Refuses a level the programme doesn't have, with a message naming the levels it does have. */
export function assertProgrammeLevel(programme: { name: string; durationYears: number }, level: number) {
  const levels = levelsFor(programme.durationYears);
  if (!Number.isInteger(level) || !levels.includes(level)) {
    throw badRequest(`${programme.name} runs for ${levels.length} year${levels.length === 1 ? "" : "s"}, so choose a level from 100 to ${levels[levels.length - 1]}.`);
  }
  return level;
}

/** Reads and checks a programme length typed into a form. */
export function readProgrammeYears(value: unknown) {
  const years = Number(value);
  if (!Number.isInteger(years) || years < MIN_PROGRAMME_YEARS || years > MAX_PROGRAMME_YEARS) {
    throw badRequest(`Enter how many years the programme takes, from ${MIN_PROGRAMME_YEARS} to ${MAX_PROGRAMME_YEARS}, for example 4 or 5.`);
  }
  return years;
}
