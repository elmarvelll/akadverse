"use client";
// The institution admin sidebar: the university and its sign-up stage at the top, the pages in groups, and the AkadVerse mark at the foot.
// From `lg` it can collapse to icons; the drawer below `lg` always shows the full list.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AtSign, Building2, CalendarDays, LayoutGrid, PanelLeftClose, PanelLeftOpen, SlidersHorizontal, UserCheck, Users, X, type LucideIcon } from "lucide-react";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { AkadverseMark } from "@/features/auth/shared/components/brand";
import SchoolLogo from "./SchoolLogo";
import { useAdminTheme } from "./theme";
import { AuditIcon, StudentIcon, TeamIcon } from "./icons";
import { PAGE_HREF, PAGE_LABEL, type InstitutionAdminPageKey } from "./pages";

export type Stage = AdminOverview["institution"]["stage"];
const STAGES: Record<Stage, { label: string; title: string; colors: string }> = {
  SETUP: { label: "Setting up", title: "Nobody can sign up yet", colors: "bg-gray-200 text-gray-700" },
  STAFF_OPEN: { label: "Staff open", title: "Staff sign-up is open", colors: "bg-gray-200 text-gray-700" },
  LIVE: { label: "Live", title: "Staff and student sign-up are open", colors: "bg-badge-green text-badge-green-ink" },
};
interface PageLink { key: InstitutionAdminPageKey; icon: LucideIcon | typeof AuditIcon }
const GROUPS: { heading?: string; pages: PageLink[] }[] = [
  { pages: [{ key: "overview", icon: LayoutGrid }] },
  { heading: "Setup", pages: [{ key: "domains", icon: AtSign }, { key: "structure", icon: Building2 }, { key: "semesters", icon: CalendarDays }] },
  { heading: "People", pages: [{ key: "students", icon: StudentIcon }, { key: "directory", icon: Users }, { key: "staff", icon: UserCheck }] },
];
// Pinned under the scrolling list, above the AkadVerse mark.
const BOTTOM: PageLink[] = [{ key: "auditLog", icon: AuditIcon }, { key: "team", icon: TeamIcon }, { key: "configuration", icon: SlidersHorizontal }];
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const iconButton = `size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-200 hover:text-gray-900 ${focusRing}`;

export default function InstitutionAdminSidebar({ institutionName, logo, stage, collapsed, onToggleCollapsed, onClose }: {
  institutionName: string; logo: string | null; stage: Stage; collapsed: boolean; onToggleCollapsed: () => void; onClose: () => void;
}) {
  const { dark } = useAdminTheme();
  const pathname = usePathname();
  // Collapsed only applies from `lg`, so everything it hides is hidden with an `lg:` class.
  const hide = collapsed ? "lg:hidden" : "";
  const links = (pages: PageLink[]) => (
    <ul>
      {pages.map(({ key, icon: Icon }) => {
        const active = pathname === PAGE_HREF[key];
        return (
          <li key={key}>
            <Link href={PAGE_HREF[key]} aria-current={active ? "page" : undefined} aria-label={PAGE_LABEL[key]} title={collapsed ? PAGE_LABEL[key] : undefined}
              className={`flex h-[34px] items-center gap-3 rounded-lg px-3 text-[13.5px] transition ${focusRing} ${collapsed ? "lg:justify-center lg:px-0" : ""} ${active ? "bg-(--nav-active) font-medium text-gray-900" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}`}>
              <Icon size={16} strokeWidth={1.75} aria-hidden className="shrink-0" />
              <span className={`truncate ${hide}`}>{PAGE_LABEL[key]}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-[72px] shrink-0 items-center gap-3 border-b border-gray-200 px-5 ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
        <SchoolLogo name={institutionName} version={logo} />
        <div className={`min-w-0 flex-1 ${hide}`}>
          <p title={institutionName} className="truncate text-[15px] font-semibold leading-tight text-gray-900">{institutionName}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <p className="truncate text-[12.5px] leading-tight text-gray-500">Admin Console</p>
            <span title={STAGES[stage].title} className={`shrink-0 rounded-full px-1.5 text-[10px] font-medium leading-4 ${STAGES[stage].colors}`}>{STAGES[stage].label}</span>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close menu" className={`flex lg:hidden ${iconButton}`}><X size={20} aria-hidden /></button>
      </div>

      <nav aria-label="Institution admin" className="flex min-h-0 flex-1 flex-col">
        <div className={`min-h-0 flex-1 overflow-y-auto py-6 ${collapsed ? "px-5 lg:px-3" : "px-5"}`}>
          {GROUPS.map(({ heading, pages }, index) => (
            <div key={heading ?? "main"} className={index ? "mt-5" : ""}>
              {heading && <p className={`mb-1 px-3 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-blue-600 ${hide}`}>{heading}</p>}
              {links(pages)}
            </div>
          ))}
        </div>
        <div className={`shrink-0 border-t border-gray-200 pt-3 ${collapsed ? "px-5 lg:px-3" : "px-5"}`}>{links(BOTTOM)}</div>
      </nav>

      <div className={`flex shrink-0 items-center gap-2.5 px-5 py-5 ${collapsed ? "lg:flex-col lg:px-0" : ""}`}>
        {collapsed && <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" title="Expand sidebar" className={`hidden lg:flex ${iconButton}`}><PanelLeftOpen size={16} aria-hidden /></button>}
        <AkadverseMark size={27} onDark={dark} className="translate-y-px" />
        <span className={`text-base font-bold leading-none tracking-tight text-gray-900 ${hide}`}>AkadVerse</span>
        {!collapsed && <button type="button" onClick={onToggleCollapsed} aria-label="Collapse sidebar" title="Collapse sidebar" className={`ml-auto hidden lg:flex ${iconButton}`}><PanelLeftClose size={16} aria-hidden /></button>}
      </div>
    </div>
  );
}
