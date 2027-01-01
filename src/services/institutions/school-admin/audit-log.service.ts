// The institution admin's audit log: what was changed at their school, by whom and when, in plain words. Read only.
// Rows come from AdminActionLog and only those saved for this school. Saved details are turned into sentences here, so
// the browser never gets the raw record, and an action with no sentence yet still shows by its name.
import type { AdminActionLog } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest } from "@/lib/service-error";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";

export const AUDIT_PAGE_SIZE = 25;

const KINDS = ["COLLEGE", "DEPARTMENT", "PROGRAMME"];
const CATEGORIES = {
  setup: ["INSTITUTION_DOMAINS_SAVED", "DOMAIN_CHANGE_REQUESTED", "DOMAIN_CHANGE_CANCELLED", "DOMAIN_CHANGE_APPROVED", "DOMAIN_CHANGE_REJECTED", "SEMESTER_NAMES_SAVED", "STRUCTURE_CSV_IMPORTED", "INSTITUTION_STAGE_CHANGED", "INSTITUTION_MODULES_CHANGED", "INSTITUTION_REQUEST_APPROVED",
    "INSTITUTION_DETAILS_SAVED", "INSTITUTION_LOGO_CHANGED", "INSTITUTION_LOGO_REMOVED",
    ...KINDS.flatMap((kind) => [`${kind}_CREATED`, `${kind}_RENAMED`]), "DEPARTMENT_MERGE_STARTED", "DEPARTMENT_MERGE_CANCELLED", "DEPARTMENT_MERGE_COMPLETED"],
  people: ["STUDENT_LIST_IMPORTED", "STUDENT_EDITED", "STUDENT_DELETED", "STAFF_LIST_IMPORTED", "STAFF_EDITED", "STAFF_DELETED", "STAFF_APPROVED", "STAFF_REJECTED", "HOD_APPOINTED", "HOD_REMOVED", "DAPU_APPOINTED", "DAPU_REMOVED"],
  team: ["INSTITUTION_ADMIN_INVITED", "INSTITUTION_ADMIN_INVITE_RESENT", "INSTITUTION_ADMIN_REMOVED", "SET_PASSWORD_LINK_RESENT"],
  academic: ["RESULTS_APPROVED", "RESULTS_SENT_BACK", "PROGRAMME_YEARS_SET"],
} as const satisfies Record<string, readonly string[]>;
export type AuditCategory = "all" | keyof typeof CATEGORIES;

const categoryOf = (action: string) => (Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).find((key) => (CATEGORIES[key] as readonly string[]).includes(action)) ?? "all";

export interface AuditItem { id: string; category: AuditCategory; at: string; what: string; detail: string | null; who: string; role: string | null }
export interface AuditPage { items: AuditItem[]; total: number; page: number; pages: number }

const ROLE_LABEL: Partial<Record<NonNullable<AdminActionLog["actorRole"]>, string>> = { institution_admin: "Admin", dapu: "DAPU", hod: "HOD", faculty: "Lecturer" };
const MODULES = { elearningEnabled: "E-Learning", productivityEnabled: "Productivity", marketplaceEnabled: "Marketplace" };

// The student and staff lists' columns.
const PERSON_FIELDS: Record<string, string> = { firstName: "Name", lastName: "Name", otherNames: "Name", email: "School email", admissionYear: "Year of admission", programmeId: "Programme", regNumber: "Reg no", matricNumber: "Matric no", levelShift: "Level", staffId: "Staff ID", departmentId: "Department" };

type Row = Pick<AdminActionLog, "id" | "adminId" | "actorRole" | "action" | "targetType" | "targetId" | "message" | "before" | "after" | "createdAt">;
export const AUDIT_ROW = { id: true, adminId: true, actorRole: true, action: true, targetType: true, targetId: true, message: true, before: true, after: true, createdAt: true } as const;
interface Names { person: (id: string) => string; department: (id: string) => string | null; programme: (id: string) => string | null }

const fields = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value) : "");
const list = (parts: (string | false | null)[]) => parts.filter(Boolean).join(" · ") || null;

const domainGroup = (role: unknown) => ({ student: "students", faculty: "lecturers", dapu: "DAPU" })[text(role)] ?? "a role";

export function describeAction(row: Row, names: Names): { what: string; detail: string | null } {
  const before = fields(row.before), after = fields(row.after);
  const person = () => names.person(row.targetId);
  const [, kind, change] = row.action.match(/^(COLLEGE|DEPARTMENT|PROGRAMME)_(CREATED|RENAMED)$/) ?? [];
  if (change === "CREATED") return { what: `Added the ${kind.toLowerCase()} ${text(after.name)}`, detail: text(after.code) || null };
  if (change === "RENAMED") return { what: `Renamed the ${kind.toLowerCase()} ${text(before.name)} to ${text(after.name)}`, detail: null };

  switch (row.action) {
    case "INSTITUTION_REQUEST_APPROVED": return { what: "Approved your university to join AkadVerse", detail: null };
    case "INSTITUTION_DETAILS_SAVED": return { what: "Changed the university's details", detail: list([before.name !== after.name && `Name: ${text(before.name)} to ${text(after.name)}`, before.website !== after.website && `Website: ${text(after.website) || "removed"}`, (before.supportEmail ?? null) !== (after.supportEmail ?? null) && `Student support email: ${text(after.supportEmail) || "removed"}`]) };
    case "INSTITUTION_LOGO_CHANGED": return { what: "Changed the university's logo", detail: null };
    case "INSTITUTION_LOGO_REMOVED": return { what: "Removed the university's logo", detail: null };
    case "INSTITUTION_DOMAINS_SAVED": return { what: "Saved the email domains", detail: list([["student", "Students"], ["faculty", "Lecturers"], ["dapu", "DAPU"]].map(([key, label]) => !!text(after[key]) && `${label}: ${text(after[key])}`)) };
    case "DOMAIN_CHANGE_REQUESTED": return { what: `Asked to change the email domain for ${domainGroup(after.role)}`, detail: `${text(before.domain)} to ${text(after.domain)}` };
    case "DOMAIN_CHANGE_CANCELLED": return { what: `Cancelled the email domain change for ${domainGroup(after.role)}`, detail: null };
    case "DOMAIN_CHANGE_APPROVED": return { what: `Approved the new email domain for ${domainGroup(after.role)}`, detail: `${text(before.domain)} to ${text(after.domain)}` };
    case "DOMAIN_CHANGE_REJECTED": return { what: `Rejected the email domain change for ${domainGroup(after.role)}`, detail: list([text(after.domain), row.message]) };
    case "SEMESTER_NAMES_SAVED": return { what: "Saved the semester names", detail: Array.isArray(row.after) ? row.after.map(text).join(", ") : null };
    case "STRUCTURE_CSV_IMPORTED": return { what: "Uploaded colleges, departments and programmes from a CSV file", detail: list([`${text(after.new) || 0} new`, `${text(after.updated) || 0} updated`]) };
    case "STUDENT_LIST_IMPORTED": case "STAFF_LIST_IMPORTED": return { what: `Uploaded the ${row.action === "STAFF_LIST_IMPORTED" ? "staff" : "student"} list`, detail: list([`${text(after.new) || 0} new`, `${text(after.updated) || 0} updated`]) };
    case "STUDENT_EDITED": case "STAFF_EDITED": return { what: `Edited the ${row.action === "STAFF_EDITED" ? "lecturer" : "student"} ${text(after.name)}`, detail: list([before.name !== after.name && `Was ${text(before.name)}`, Array.isArray(after.changed) && [...new Set(after.changed.map((key) => PERSON_FIELDS[text(key)]).filter(Boolean))].join(", ")]) };
    case "STUDENT_DELETED": case "STAFF_DELETED": return { what: `Deleted the ${row.action === "STAFF_DELETED" ? "lecturer" : "student"} ${text(before.name)}`, detail: list([text(before.email), !!before.signedUp && "Account closed"]) };
    case "INSTITUTION_STAGE_CHANGED": return { what: after.stage === "STAFF_OPEN" ? "Opened staff sign-up" : after.stage === "LIVE" ? "Opened student sign-up" : "Changed the sign-up stage", detail: null };
    case "INSTITUTION_MODULES_CHANGED": return { what: "Changed which AkadVerse modules are on", detail: list(Object.entries(MODULES).map(([key, label]) => before[key] !== after[key] && `${label} turned ${after[key] ? "on" : "off"}`)) };
    case "DEPARTMENT_MERGE_STARTED": return { what: `Started merging ${text(after.from)} into ${text(after.into)}`, detail: null };
    case "DEPARTMENT_MERGE_CANCELLED": return { what: "Cancelled a department merge", detail: null };
    case "DEPARTMENT_MERGE_COMPLETED": return { what: `Merged ${text(after.from)} into ${text(after.into)}`, detail: null };
    case "STAFF_APPROVED": return { what: `Approved ${person()} as ${after.role === "dapu" ? "DAPU" : "a lecturer"}`, detail: null };
    case "STAFF_REJECTED": return { what: `Rejected ${person()} as ${after.role === "dapu" ? "DAPU" : "a lecturer"}`, detail: row.message };
    case "DAPU_APPOINTED": return { what: `Made ${person()} DAPU`, detail: null };
    case "DAPU_REMOVED": return { what: `Removed ${person()} as DAPU`, detail: "Still a lecturer" };
    case "HOD_APPOINTED": return { what: `Made ${person()} a HOD`, detail: names.department(text(after.departmentId)) };
    case "HOD_REMOVED": return { what: `Removed ${person()} as HOD`, detail: names.department(text(before.departmentId)) };
    case "INSTITUTION_ADMIN_INVITED": return { what: `Invited ${person()} to the team`, detail: text(after.email) || null };
    case "INSTITUTION_ADMIN_INVITE_RESENT": return { what: `Sent ${person()} a new invitation`, detail: null };
    case "INSTITUTION_ADMIN_REMOVED": return { what: `Removed ${person()} from the team`, detail: text(before.email) || null };
    case "SET_PASSWORD_LINK_RESENT": return { what: `Sent ${person()} a new link to set their password`, detail: null };
    case "RESULTS_APPROVED": return { what: "Approved results", detail: row.message };
    case "RESULTS_SENT_BACK": return { what: "Sent results back to the lecturer", detail: row.message };
    case "PROGRAMME_YEARS_SET": return { what: `Set how long ${names.programme(row.targetId) ?? "a programme"} takes`, detail: `${text(before.durationYears) ? `${text(before.durationYears)} to ` : ""}${text(after.durationYears)} years` };
    default: { const words = row.action.toLowerCase().replaceAll("_", " "); return { what: words.charAt(0).toUpperCase() + words.slice(1), detail: null }; }
  }
}

/** One page of the school's changes, newest first. */
export async function listAuditLog(admin: SchoolAdmin, input: { category?: string; page?: number }): Promise<AuditPage> {
  const category = input.category || "all";
  if (category !== "all" && !Object.hasOwn(CATEGORIES, category)) throw badRequest("Choose which changes to show.");
  const where = { institutionId: admin.institutionId, ...(category === "all" ? {} : { action: { in: [...CATEGORIES[category as keyof typeof CATEGORIES]] } }) };

  const total = await prisma.adminActionLog.count({ where });
  const pages = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(input.page || 1)));
  const rows = await prisma.adminActionLog.findMany({
    where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * AUDIT_PAGE_SIZE, take: AUDIT_PAGE_SIZE,
    select: AUDIT_ROW,
  });
  return { total, page, pages, items: await inPlainWords(admin, rows) };
}

/** Saved rows of this school as sentences, in the same order. */
export async function inPlainWords(admin: SchoolAdmin, rows: Row[]): Promise<AuditItem[]> {
  const departmentIds = rows.flatMap((row) => [text(fields(row.before).departmentId), text(fields(row.after).departmentId)]).filter(Boolean);
  const programmeIds = rows.filter((row) => row.action === "PROGRAMME_YEARS_SET").map((row) => row.targetId);
  const [people, departments, programmes] = await Promise.all([
    // Only this school's accounts have their names shown.
    prisma.user.findMany({ where: { id: { in: rows.flatMap((row) => [row.adminId, row.targetId]) }, institutionMembership: { is: { institutionId: admin.institutionId } } }, select: { id: true, firstName: true, lastName: true } }),
    departmentIds.length ? admin.db.department.findMany({ where: { id: { in: departmentIds } }, select: { id: true, name: true } }) : [],
    programmeIds.length ? admin.db.programme.findMany({ where: { id: { in: programmeIds } }, select: { id: true, name: true } }) : [],
  ]);
  const personName = new Map(people.map((row) => [row.id, `${row.firstName} ${row.lastName}`.trim()]));
  const departmentName = new Map(departments.map((row) => [row.id, row.name]));
  const programmeName = new Map(programmes.map((row) => [row.id, row.name]));
  const names: Names = { person: (id) => personName.get(id) ?? "a former account", department: (id) => departmentName.get(id) ?? null, programme: (id) => programmeName.get(id) ?? null };

  return rows.map((row) => ({
    id: row.id, category: categoryOf(row.action), at: row.createdAt.toISOString(), ...describeAction(row, names),
    // Schools see that AkadVerse did it, not which of its staff.
    ...(row.actorRole === "super_admin" ? { who: "AkadVerse", role: null } : { who: personName.get(row.adminId) ?? "Former account", role: (row.actorRole && ROLE_LABEL[row.actorRole]) ?? null }),
  }));
}
