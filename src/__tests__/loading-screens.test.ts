// Next only shows a loading.tsx when moving between that folder's own children. So every folder where people can move
// between two pages needs one, or the click seems to do nothing until the next page is ready.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { it } from "node:test";

const APP = join(process.cwd(), "src/app");
// Sign-in pages are light, and these three only separate areas, each of which has its own.
const EXEMPT = new Set(["", "(auth)", "(dashboard)"]);

it("every folder with more than one page to move between has a loading screen", () => {
  const missing: string[] = [];
  /** Whether there is a page in or under `folder`. */
  const visit = (folder: string): boolean => {
    const entries = readdirSync(join(APP, folder), { withFileTypes: true });
    const children = entries.filter((entry) => entry.isDirectory() && entry.name !== "api" && visit(folder ? `${folder}/${entry.name}` : entry.name)).length;
    const pages = children + (entries.some((entry) => entry.name === "page.tsx") ? 1 : 0);
    if (pages > 1 && !EXEMPT.has(folder) && !existsSync(join(APP, folder, "loading.tsx"))) missing.push(folder);
    return pages > 0;
  };
  visit("");
  assert.deepEqual(missing, []);
});
