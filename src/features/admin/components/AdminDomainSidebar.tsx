// src/features/admin/components/AdminDomainSidebar.tsx
//
// The admin area's central navigation — one entry per platform domain, so
// this is the single overview point an admin lands in regardless of which
// domain they need. Navigation only, same as every other admin nav in this
// app: the real security boundary is requireSuperAdmin() on each domain's own
// API calls, not this menu.
//
// Styled to match the E-Learning sidebar (src/features/e-learning/shared/components/Sidebar.tsx): same rows, active
// state, accent bar, group heading, pinned "Collapse" footer and desktop icon rail. Collapsed state is owned by
// AdminShell.tsx; below `lg` (the mobile drawer) the full list is always shown.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react";
import { ADMIN_DOMAINS } from "@/features/admin/components/domains";

const OVERVIEW_HREF = "/super-admin/dashboard";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const row = `group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition ${focusRing}`;
const rowIdle = "text-gray-600 hover:bg-gray-100 hover:text-gray-900";
const rowActive = "bg-blue-50 text-blue-700";
const iconIdle = "shrink-0 text-gray-400 group-hover:text-gray-600";
const iconActive = "shrink-0 text-blue-600";
const AccentBar = () => <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-blue-600" />;

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  soon?: boolean;
}

const OVERVIEW: Item = { href: OVERVIEW_HREF, label: "Overview", icon: LayoutGrid };
const DOMAINS: Item[] = ADMIN_DOMAINS.map((domain) => ({ href: domain.href, label: domain.label, icon: domain.icon, soon: !domain.implemented }));

export default function AdminDomainSidebar({ collapsed = false, onToggleCollapsed }: { collapsed?: boolean; onToggleCollapsed?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === OVERVIEW_HREF ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const renderRow = ({ href, label, icon: Icon, soon }: Item) => {
    const active = isActive(href);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${row} ${active ? rowActive : rowIdle}`}>
        {active && <AccentBar />}
        <Icon size={18} aria-hidden className={active ? iconActive : iconIdle} />
        <span className="flex-1">{label}</span>
        {soon && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Soon</span>}
      </Link>
    );
  };

  const renderRailIcon = ({ href, label, icon: Icon, soon }: Item) => {
    const active = isActive(href);
    const title = soon ? `${label} (coming soon)` : label;
    return (
      <Link
        key={href}
        href={href}
        aria-label={title}
        title={title}
        aria-current={active ? "page" : undefined}
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${focusRing} ${active ? rowActive : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"}`}
      >
        <Icon size={18} aria-hidden />
      </Link>
    );
  };

  // Desktop icon rail (collapsed).
  const rail = collapsed && (
    <div className="hidden h-full flex-col lg:flex">
      <nav aria-label="Admin" className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto py-4">
        {renderRailIcon(OVERVIEW)}
        <span aria-hidden className="my-2 h-px w-6 shrink-0 bg-gray-200" />
        {DOMAINS.map(renderRailIcon)}
      </nav>
      <div className="flex shrink-0 flex-col items-center border-t border-gray-100 py-3">
        <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" title="Expand sidebar" aria-expanded={false} className={`flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 ${focusRing}`}>
          <PanelLeftOpen size={18} aria-hidden />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {rail}
      <div className={`flex h-full flex-col ${collapsed ? "lg:hidden" : ""}`}>
        <nav aria-label="Admin" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3 lg:pt-4">
          {renderRow(OVERVIEW)}
          <p className="px-3 pt-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Domains</p>
          {DOMAINS.map(renderRow)}
        </nav>

        {onToggleCollapsed && (
          <div className="hidden shrink-0 border-t border-gray-100 p-3 lg:block">
            <button type="button" onClick={onToggleCollapsed} aria-expanded className={`${row} ${rowIdle}`}>
              <PanelLeftClose size={18} aria-hidden className={iconIdle} />
              Collapse
            </button>
          </div>
        )}
      </div>
    </>
  );
}
