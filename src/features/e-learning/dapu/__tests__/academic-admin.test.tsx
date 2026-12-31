import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { academicState, DAPU_HOME, daysBetween, isDapuOperation, operationsReady, validateSemesterDates, type DapuSession } from "../academic-session";
import { getDapuNav, dapuRouteLabel } from "@/features/e-learning/shared/components/nav-config";

let pathname = DAPU_HOME;
mock.module("next/navigation", { namedExports: { usePathname: () => pathname } });
mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
const calendar: DapuSession = { id: "session", name: "2028/2029 Session", isCurrent: true, isActive: true, startDate: "2026-09-01", endDate: "2027-07-31", semesters: [{ id: "alpha", name: "Institution semester", sequence: 1, isCurrent: true, isActive: true, startDate: "2026-09-01", endDate: "2027-01-31" }] };
let Context: typeof import("../components/AcademicContext");
let Sidebar: typeof import("@/features/e-learning/shared/components/Sidebar").default;
before(async () => {
  Context = await import("../components/AcademicContext");
  ({ default: Sidebar } = await import("@/features/e-learning/shared/components/Sidebar"));
});

it("uses the institution's current session and backend readiness rather than a fixed year", () => {
  assert.equal(academicState([calendar]).sessionName, "2028/2029 Session");
  assert.equal(operationsReady(academicState([])), false);
  assert.equal(operationsReady(academicState([calendar])), false);
  assert.equal(operationsReady({ ...academicState([calendar]), operationsAllowed: true }), true);
  assert.equal(operationsReady({ ...academicState([{ ...calendar, isCurrent: false }]), operationsAllowed: true }), false);
});

it("keeps configuration independent of activation and recognizes direct legacy operation URLs", () => {
  for (const suffix of ["course-management", "course-catalogue", "curriculum-management", "academic-policies", "course-structure/review", "programmes", "hods"]) assert.equal(isDapuOperation(`${DAPU_HOME}/${suffix}`), false);
  for (const suffix of ["calendar-timelines", "timetables", "timetable/review", "timeframes/course-registration", "applications-approvals", "announcements"]) assert.equal(isDapuOperation(`${DAPU_HOME}/${suffix}`), true);
  assert.equal(isDapuOperation(`${DAPU_HOME}/hods-unrelated`), false);
});

it("provides every redesigned sidebar destination without standalone people, programme or result pages", () => {
  const navigation = getDapuNav();
  assert.equal(navigation.length, 11);
  assert.deepEqual([...new Set(navigation.map(item => item.group))], ["Overview", "Academic Setup", "Academic Configuration", "Academic Operations", "Administration"]);
  assert.deepEqual(navigation.filter(item=>item.group==="Administration").map(item=>item.label),["Configuration Panel","Teams"]);
  assert.doesNotMatch(JSON.stringify(navigation),/Activity and Audit Logs|Activity & Audit Logs/);
  for (const item of navigation) assert.ok(existsSync(`src/app/(dashboard)${item.href}/page.tsx`), `Missing route: ${item.href}`);
  assert.doesNotMatch(JSON.stringify(navigation), /Results|GPA|Students|Lecturers|Programme Length|result-upload|result-revalidation/);
});

it("keeps operational preparation navigation accessible in both sidebar sizes", () => {
  for (const collapsed of [true, false]) {
    const html = renderToStaticMarkup(<Context.DapuAcademicProvider state={academicState([])}><Sidebar role="dapu" isLevelAdviser={false} collapsed={collapsed} /></Context.DapuAcademicProvider>);
    assert.match(html, /href="\/dapu\/e-learning\/calendar-timelines"/);
    assert.match(html, /href="\/dapu\/e-learning\/academic-policies"/);
    assert.match(html, /href="\/dapu\/e-learning\/hods"/);
  }
});

it("keeps academic preparation and history accessible while locking legacy current operations", () => {
  pathname = `${DAPU_HOME}/timetables`;
  const render = (allowed: boolean) => renderToStaticMarkup(<Context.DapuAcademicProvider state={{ ...academicState([calendar]), operationsAllowed: allowed }}><Context.DapuPageFrame><p>Timetable operation</p></Context.DapuPageFrame></Context.DapuAcademicProvider>);
  assert.match(render(false), /Timetable operation/);
  pathname = `${DAPU_HOME}/timetable/review`;
  assert.doesNotMatch(render(false), /Timetable operation/);
  assert.match(render(true), /Timetable operation/);
  pathname = `${DAPU_HOME}/hods`;
  assert.match(render(false), /Timetable operation/);
});

it("validates semester ranges and academic-session boundaries and derives durations", () => {
  assert.match(validateSemesterDates("", "", null, null)!, /Choose/);
  assert.match(validateSemesterDates("2026-10-02", "2026-10-01", null, null)!, /after/);
  assert.match(validateSemesterDates("2026-08-01", "2026-12-01", calendar.startDate, calendar.endDate)!, /before/);
  assert.match(validateSemesterDates("2026-10-01", "2027-08-01", calendar.startDate, calendar.endDate)!, /after/);
  assert.equal(validateSemesterDates("2026-09-01", "2027-01-31", calendar.startDate, calendar.endDate), null);
  assert.equal(daysBetween("2026-09-01", "2026-09-15"), 14);
});

it("derives deep-link navbar labels from DAPU navigation and retained aliases",()=>{assert.equal(dapuRouteLabel('/dapu/e-learning/curriculum-management/version/allocations'),'Curriculum Management');assert.equal(dapuRouteLabel('/dapu/e-learning/academic-policies'),'Configuration Panel');assert.equal(dapuRouteLabel('/dapu/e-learning/teams'),'Teams');assert.equal(dapuRouteLabel('/dapu/e-learning/calendar-timelines'),'Calendar & Timeline');assert.equal(dapuRouteLabel('/dapu/e-learning/programmes'),'Configuration Panel');});
