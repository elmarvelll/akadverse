// What the top bar's search can find: this area's pages, the school's structure, its admins and staff to approve.
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { PAGE_HREF, PAGE_LABEL, type InstitutionAdminPageKey } from "./pages";

export interface PendingStaff { userId: string; createdAt: string; canDecide: boolean; user: { firstName: string; lastName: string; email: string; role: string } }
export interface SearchItem { key: string; label: string; detail: string; href: string }

export const PAGE_ITEMS: SearchItem[] = (Object.keys(PAGE_HREF) as InstitutionAdminPageKey[])
  .map((key) => ({ key, label: PAGE_LABEL[key], detail: "Page", href: PAGE_HREF[key] }));

export function searchItems({ structure, admins }: Pick<AdminOverview, "structure" | "admins">, pending: PendingStaff[]): SearchItem[] {
  const structureItems = (kind: string, rows: { id: string; code: string; name: string }[]) =>
    rows.map((row) => ({ key: row.id, label: row.name, detail: `${kind} · ${row.code}`, href: `${PAGE_HREF.structure}#${row.id}` }));
  return [
    ...PAGE_ITEMS,
    ...structureItems("College", structure.colleges),
    ...structureItems("Department", structure.departments),
    ...structureItems("Programme", structure.programmes),
    ...pending.map(({ userId, user }) => ({ key: `staff-${userId}`, label: `${user.firstName} ${user.lastName}`, detail: `Waiting for approval · ${user.email}`, href: PAGE_HREF.staff })),
    ...admins.map((admin) => ({ key: `admin-${admin.id}`, label: `${admin.firstName} ${admin.lastName}`, detail: `Admin · ${admin.email}`, href: PAGE_HREF.team })),
  ];
}

/** Items containing every word typed, in any order. */
export function matchItems(items: SearchItem[], query: string, limit = 8): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items.filter((item) => words.every((word) => `${item.label} ${item.detail}`.toLowerCase().includes(word))).slice(0, limit);
}
