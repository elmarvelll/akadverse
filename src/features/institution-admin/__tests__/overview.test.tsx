import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { matchItems, searchItems } from "@/features/institution-admin/components/search";

mock.module("next/link", { defaultExport: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a> });
mock.module("next/navigation", { namedExports: { usePathname: () => "/institution-admin/staff-directory", useRouter: () => ({ refresh() {} }), useSearchParams: () => new URLSearchParams(search) } });
let search = "";
let AdminArea: typeof import("@/features/institution-admin/components/AdminArea").default;
let Shell: typeof import("@/features/institution-admin/components/InstitutionAdminShell").default;
before(async () => {
  ({ default: AdminArea } = await import("@/features/institution-admin/components/AdminArea"));
  ({ default: Shell } = await import("@/features/institution-admin/components/InstitutionAdminShell"));
});

const overview = (stage: "SETUP" | "LIVE", staffNotSignedUp = 0): AdminOverview => ({
  institution: { name: "Test University", stage },
  domainChanges: { student: null, faculty: null },
  checklist: { stage, complete: false, publishedProgrammes: 0, items: [
    { key: "domains", done: true, detail: "2 of 2 saved" }, { key: "colleges", done: false, detail: "0 added" }, { key: "departments", done: false, detail: "0 added" },
    { key: "programmes", done: false, detail: "0 added" }, { key: "semesters", done: false, detail: "Not saved" }] },
  domains: { student: null, faculty: null }, structure: { colleges: [], departments: [], programmes: [] }, semesterNames: [], admins: [],
  people: { students: 1, lecturers: 0, dapu: 0, staffNotSignedUp }, elearning: { enabled: true, open: false },
});

it("the dashboard shows the people counts and a row for each setup step", () => {
  const html = renderToStaticMarkup(<AdminArea page="overview" initial={overview("LIVE")} />);
  assert.match(html, /href="\/institution-admin\/students\?show=joined"[^>]*>Students<\/a><\/dt><dd[^>]*>1</);
  assert.match(html, /href="\/institution-admin\/staff-directory\?role=lecturers"[^>]*>Lecturers<\/a><\/dt>[\s\S]*?0 departments/);
  assert.match(html, /Nobody left/);
  assert.match(html, /stands today · <span>Updated just now<\/span><button[^>]*>[\s\S]*?Refresh<\/button>/);
  assert.match(html, /1 of 5 done/);
  assert.match(html, />Complete setup<\/h2>/);
  assert.match(html, /role="progressbar"[^>]*aria-valuetext="20% complete"[\s\S]*?width:20%[\s\S]*?>20%</);
  assert.match(html, /aria-label="Done"[\s\S]*?<a href="\/institution-admin\/email-domains" aria-label="Edit email domains"/);
  // Only the first step still to do has the blue button.
  assert.match(html, /bg-blue-600[^>]*>Add colleges</);
  assert.equal(html.match(/bg-blue-600 text-white/g)?.length, 1);
  assert.match(html, /href="\/institution-admin\/semesters"/);
  assert.match(html, /href="\/institution-admin\/staff-directory\?role=dapu"[^>]*>DAPU<\/a>/);
  assert.match(renderToStaticMarkup(<AdminArea page="overview" initial={overview("LIVE", 2)} />), /href="\/institution-admin\/staff-directory\?show=waiting"[^>]*>Staff not signed up<\/a><\/dt><dd[^>]*>2<[\s\S]*?On your staff list/);
});

it("the staff directory opens on the role in the address; both pages take an uploaded list", () => {
  search = "role=dapu";
  try {
    assert.match(renderToStaticMarkup(<AdminArea page="directory" initial={overview("LIVE")} />), /aria-label="Search staff"[\s\S]*aria-label="Show"[\s\S]*DAPU/);
    assert.match(renderToStaticMarkup(<AdminArea page="directory" initial={overview("LIVE")} />), />Download the template<\/button>/);
    search = "show=waiting";
    assert.match(renderToStaticMarkup(<AdminArea page="students" initial={overview("LIVE")} />), />Download the template<\/button>[\s\S]*Choose CSV file[\s\S]*Not signed up yet/);
  } finally { search = ""; }
});

it("the FAQs page only says it is being built", () => {
  assert.match(renderToStaticMarkup(<AdminArea page="faqs" initial={overview("LIVE")} />), /^<div[^>]*><p[^>]*>Build in progress<\/p><\/div>$/);
});

it("says E-Learning is closed until setup is done, and who can open it", () => {
  const html = (value: AdminOverview) => renderToStaticMarkup(<AdminArea page="overview" initial={value} />);
  assert.match(html(overview("SETUP")), /use E-Learning until setup is done[\s\S]*then open staff sign-up/);
  assert.match(html(overview("LIVE")), /use E-Learning until setup is done[\s\S]*href="\/institution-admin\/configuration"[^>]*>turn it on in the Configuration Panel/);
  assert.match(html({ ...overview("SETUP"), elearning: { enabled: false, open: false } }), /turn it on in the Configuration Panel/);
  assert.doesNotMatch(html({ ...overview("LIVE"), elearning: { enabled: true, open: true } }), /until setup is done/);
});

it("the admins page stays closed while the school is still setting up", () => {
  assert.match(renderToStaticMarkup(<AdminArea page="team" initial={overview("SETUP")} />), /opens later in your setup/);
  assert.match(renderToStaticMarkup(<AdminArea page="team" initial={overview("LIVE")} />), /Invite another admin/);
});

it("the sidebar marks only the open page and shows no super admin links", () => {
  const html = renderToStaticMarkup(<Shell institutionName="Test University" stage="LIVE" adminName="Ada Obi" initialCollapsed={false}><p>content</p></Shell>);
  assert.deepEqual([...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)].map((match) => match[0].match(/href="([^"]+)"/)?.[1]), ["/institution-admin/staff-directory"]);
  assert.doesNotMatch(html, /super-admin/);
  // Audit log and Team come last, above the AkadVerse mark.
  assert.doesNotMatch(html, /Staff approvals/);
  assert.match(html, />Staff<\/span>[\s\S]*>Audit log<\/span>[\s\S]*>Team<\/span>[\s\S]*>Configuration Panel<\/span>[\s\S]*Collapse sidebar/);
  assert.match(html, />Overview<\/span>/);
  assert.match(html, />Test University<\/p>[\s\S]*?>Admin Console<\/p><span[^>]*bg-badge-green[^>]*>Live</);
  assert.match(html, />Akadverse<\/a>[\s\S]*<h1[^>]*>Staff<\/h1>/);
  assert.match(html, />AO<\/span>/);
  assert.match(html, /aria-label="Search your university"/);
  assert.match(html, /aria-label="Notifications"[\s\S]*aria-label="FAQs"/);
});

it("search finds pages, structure and admins by any words", () => {
  const { structure } = overview("LIVE");
  const admins = [{ id: "u1", firstName: "Ada", lastName: "Obi", email: "ada@test.edu" }] as AdminOverview["admins"];
  const items = searchItems({ admins, structure: { ...structure, departments: [{ id: "d1", code: "CIS", name: "Computer Science", collegeId: "c1" }] } });
  const hrefs = (query: string) => matchItems(items, query).map((item) => item.href);
  assert.deepEqual(hrefs("science computer"), ["/institution-admin/structure#d1"]);
  assert.deepEqual(hrefs("cis"), ["/institution-admin/structure#d1"]);
  assert.deepEqual(hrefs("obi"), ["/institution-admin/team"]);
  assert.deepEqual(hrefs("semester"), ["/institution-admin/semesters"]);
  assert.deepEqual(hrefs("  "), []);
});
