import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { elearningDb } from "@/lib/database/elearning";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
let context: CurrentAcademicContext | null = null;
mock.module("next/navigation", { namedExports: { useRouter: () => ({ refresh() {} }) } });
mock.module("@/services/e-learning/shared/academic-calendar", { namedExports: { getCurrentAcademicContext: async () => context } });
let page: typeof import("@/features/e-learning/student/dashboard/views/PageView").default;
before(async () => { page = (await import("@/features/e-learning/student/dashboard/views/PageView")).default; });
after(async () => { await elearningDb.$disconnect(); });
it("renders the real student dashboard with an enrolled student's local academic records", async () => {
  const scenario = await courseScenario({ institutionalIdentity: true }); context = scenario.ctx;
  signInAs({ id: scenario.studentId, email: "student@example.test" });
  const html = renderToStaticMarkup(await page());
  assert.match(html, /Your academic overview/); assert.ok(html.includes(scenario.ctx.session!.name)); assert.match(html, /Approved/);
});

it("explains missing academic setup without failing the dashboard", async () => {
  const scenario = await courseScenario({ institutionalIdentity: true });
  signInAs({ id: scenario.studentId, email: "student@example.test" });
  for (const missing of [null, { ...scenario.ctx, semester: null }]) {
    context = missing;
    const html = renderToStaticMarkup(await page());
    assert.match(html, /No active semester is available/);
    assert.match(html, /after DAPU activates the semester/);
    assert.doesNotMatch(html, /Level adviser → HOD/);
  }
});
