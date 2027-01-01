// The institution admin area's pages and their addresses, shared by the sidebar, the overview's cards and the views.
// Not in a "use client" file, so the server layout gets the cookie name as a string.
export const INSTITUTION_SIDEBAR_COOKIE = "institution-admin-sidebar";

export const PAGE_HREF = {
  overview: "/institution-admin",
  domains: "/institution-admin/email-domains",
  structure: "/institution-admin/structure",
  semesters: "/institution-admin/semesters",
  students: "/institution-admin/students",
  directory: "/institution-admin/staff-directory",
  auditLog: "/institution-admin/audit-log",
  team: "/institution-admin/team",
  configuration: "/institution-admin/configuration",
  faqs: "/institution-admin/faqs",
} as const;
export type InstitutionAdminPageKey = keyof typeof PAGE_HREF;

/** The page an address belongs to; a student's own page belongs to Students, a lecturer's to Staff. */
export const pageAt = (pathname: string | null): InstitutionAdminPageKey =>
  (Object.keys(PAGE_HREF) as InstitutionAdminPageKey[]).find((key) => PAGE_HREF[key] === pathname) ?? (["students", "directory"] as const).find((key) => pathname?.startsWith(`${PAGE_HREF[key]}/`)) ?? "overview";

/** Each page's name, in the sidebar, the top bar and search. */
export const PAGE_LABEL: Record<InstitutionAdminPageKey, string> = {
  overview: "Overview",
  domains: "Email domains",
  structure: "Colleges & departments",
  semesters: "Semesters",
  students: "Students",
  directory: "Staff",
  auditLog: "Audit log",
  team: "Team",
  configuration: "Configuration Panel",
  faqs: "FAQs",
};

/** The link in a toast after a setup step is saved. */
export const SETUP_LINK = { label: "Back to setup steps", href: PAGE_HREF.overview };
