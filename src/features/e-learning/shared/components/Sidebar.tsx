"use client";
import { AkadverseMark } from "@/features/auth/shared/components/brand";
import { useAdminTheme } from "@/features/institution-admin/components/theme";
// src/features/e-learning/shared/components/Sidebar.tsx
//
// Renders one of the role-specific nav trees from nav-config.ts, with
// Study-Zone/Course-Control-style sections expandable (AGENTS.md §10/§41).
//
// Client component because of the expand/collapse state, the active-route
// highlight (usePathname), AND because nav-config.ts's trees carry
// lucide-react icon *components* — those can't cross the server->client
// prop boundary (see layout.tsx's header comment), so this component
// builds its own nav tree from the plain `role`/`isLevelAdviser` values
// layout.tsx passes down, rather than receiving a built tree as a prop.
// `role` itself was already resolved server-side from the session
// (src/services/e-learning/shared/auth.ts) — nothing here re-derives it from
// anything client-controllable.
//
// Layout: a scrolling nav (sections under optional group headings) above a
// pinned footer holding the "Collapse" control.
// From `lg` the whole sidebar can collapse to an icon rail (state owned by
// Shell.tsx). In the rail a direct link stays a link; a group's icon re-expands
// the sidebar with that group open. Below `lg` (the mobile drawer) the full
// tree is always shown, whatever the desktop choice is.



import { Fragment, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronDown, LockKeyhole, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useAcademicAvailability } from "./AcademicAvailabilityContext";
import { SidebarBackLink } from "@/components/sidebar-back-link";
import type { ElearningRole } from "@/services/e-learning/shared/auth";
import type { NavLeaf, NavSection } from "@/features/e-learning/shared/components/nav-config";
import { getBackLink, getStudentNav, getFacultyNav, getHodNav, getDapuNav, getDeanNav, getVcNav } from "@/features/e-learning/shared/components/nav-config";
import { useDapuAccess } from "./DapuAccess";

const leafHrefs = (leaf: NavLeaf): string[] => (leaf.href ? [leaf.href] : (leaf.children ?? []).flatMap(leafHrefs));

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
// Top-level rows (links, group toggles, the Collapse button).
const row = `group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition ${focusRing}`;
const rowIdle = "text-gray-600 hover:bg-gray-100 hover:text-gray-900";
const rowActive = "bg-blue-50 text-blue-700";
const iconIdle = "shrink-0 text-gray-400 group-hover:text-gray-600";
const iconActive = "shrink-0 text-blue-600";
const AccentBar = () => <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-blue-600" />;

export default function Sidebar({
  role,
  isLevelAdviser,
  collapsed = false,
  onToggleCollapsed,
}: {
  role: ElearningRole;
  isLevelAdviser: boolean;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}) {
  const { dark } = useAdminTheme();
  const pathname = usePathname();
  const can = useDapuAccess();
  const lockedPaths = useAcademicAvailability();
  const isLocked = (href?: string) => !!href && lockedPaths.some(path => href === path || href.startsWith(`${path}/`));

  const sections =
    role === "student"
      ? getStudentNav()
      : role === "faculty"
        ? getFacultyNav(isLevelAdviser)
        : role === "hod"
          ? getHodNav()
          : role === "dapu"
            ? getDapuNav().filter(item => item.label !== "Teams" || can("MANAGE_TEAMS"))
            : role === "dean"
              ? getDeanNav()
              : getVcNav();

  // A section starts expanded if the current route is already inside it —
  // otherwise collapsed, so the sidebar doesn't default to showing every
  // group open at once.
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const collect = (label: string, leaves: NavLeaf[]) => {
      for (const leaf of leaves) {
        if (leaf.children && leaf.children.flatMap(leafHrefs).some((h) => pathname.startsWith(h))) {
          initial[`${label}/${leaf.label}`] = true;
          initial[label] = true;
          collect(`${label}/${leaf.label}`, leaf.children);
        } else if (leaf.href && pathname.startsWith(leaf.href)) {
          initial[label] = true;
        }
      }
    };
    for (const section of sections) collect(section.label, section.children ?? []);
    return initial;
  });

  const toggleSection = (label: string) => {
    setOpenSections((current) => ({ ...current, [label]: !current[label] }));
  };

  if (sections.length === 0) {
    return null;
  }

  const backLink = getBackLink(role);
  const isActiveHref = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const sectionActive = (section: NavSection) =>
    section.href
      ? pathname === section.href || (!!section.activeOnSubpaths && pathname.startsWith(`${section.href}/`))
      : (section.children ?? []).flatMap(leafHrefs).some(isActiveHref);
  // A heading is printed above the first section of each run sharing a group.
  const headingFor = (index: number) => {
    const group = sections[index].group;
    return group && group !== sections[index - 1]?.group ? group : null;
  };

  // Pages inside a group (and nested groups such as Course Control).
  const renderLeaf = (parent: string, leaf: NavLeaf) => {
    const LeafIcon = leaf.icon;
    if (leaf.children) {
      const key = `${parent}/${leaf.label}`;
      const open = !!openSections[key];
      const containsActive = leaf.children.flatMap(leafHrefs).some(isActiveHref);
      return (
        <div key={key}>
          <button
            type="button"
            onClick={() => toggleSection(key)}
            aria-expanded={open}
            className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] transition ${focusRing} ${
              containsActive && !open ? "font-medium text-blue-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              {LeafIcon && <LeafIcon size={14} aria-hidden />}
              {leaf.label}
            </span>
            <ChevronDown size={14} aria-hidden className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <div className="mt-0.5 ml-3 space-y-0.5 border-l border-gray-200 pl-2">{leaf.children.map((c) => renderLeaf(key, c))}</div>}
        </div>
      );
    }
    const active = !!leaf.href && isActiveHref(leaf.href);
    return (
      <Link
        key={leaf.href}
        href={leaf.href!}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap transition ${focusRing} ${
          active ? "bg-blue-50 font-medium text-blue-700" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        }`}
      >
        {LeafIcon && <LeafIcon size={14} aria-hidden />}
        {leaf.label}
      </Link>
    );
  };

  const renderSection = (section: NavSection) => {
    const Icon = section.icon;
    const active = sectionActive(section);

    // Direct link (e.g. "Dashboard") — no expand/collapse.
    if (section.href) {
      return (
        <Link key={section.label} href={section.href} aria-current={active ? "page" : undefined} title={isLocked(section.href) ? "Active session and semester required. Historical records remain available." : undefined} className={`${row} ${active ? rowActive : rowIdle}`}>
          {active && <AccentBar />}
          <Icon size={18} aria-hidden className={active ? iconActive : iconIdle} />
          {section.label}
          {isLocked(section.href) && <LockKeyhole size={13} className="ml-auto shrink-0 text-amber-600" aria-label="Setup required" />}
        </Link>
      );
    }

    // A group with no pages yet is a plain label, not an expander that opens onto nothing.
    if (!section.children || section.children.length === 0) {
      return (
        <div key={section.label} className={`${row} text-gray-400`}>
          <Icon size={18} aria-hidden className="shrink-0" />
          {section.label}
        </div>
      );
    }

    // Expandable group (e.g. "Academic Essentials"). While closed it still shows when you're somewhere inside it.
    const isOpen = !!openSections[section.label];
    const highlight = active && !isOpen;
    return (
      <div key={section.label}>
        <button type="button" onClick={() => toggleSection(section.label)} aria-expanded={isOpen} className={`${row} justify-between ${highlight ? rowActive : rowIdle}`}>
          {highlight && <AccentBar />}
          <span className="flex items-center gap-3">
            <Icon size={18} aria-hidden className={highlight ? iconActive : iconIdle} />
            {section.label}
          </span>
          <ChevronDown size={16} aria-hidden className={`shrink-0 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
        {isOpen && <div className="mt-0.5 mb-1 ml-[1.375rem] space-y-0.5 border-l border-gray-200 pl-3">{section.children.map((leaf) => renderLeaf(section.label, leaf))}</div>}
      </div>
    );
  };

  // Desktop icon rail (collapsed).
  const rail = collapsed && (
    <div className="hidden h-full flex-col lg:flex">
      <nav aria-label="E-Learning" className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto py-4">
        {backLink && (
          <>
            <Link href={backLink.href} aria-label={backLink.label} title={backLink.label} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#374151] transition hover:bg-[#e2e8f099] hover:text-[#185cff] ${focusRing}`}>
              <ArrowLeft size={18} aria-hidden />
            </Link>
            <span aria-hidden className="my-2 h-px w-6 shrink-0 bg-gray-200" />
          </>
        )}
        {sections.map((section, index) => {
          const Icon = section.icon;
          const active = sectionActive(section);
          const cls = `relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${focusRing} ${active ? rowActive : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"}`;
          return (
            <Fragment key={section.label}>
              {index > 0 && headingFor(index) && <span aria-hidden className="my-2 h-px w-6 shrink-0 bg-gray-200" />}
              {section.href ? (
                <Link href={section.href} aria-label={`${section.label}${isLocked(section.href) ? " — setup required" : ""}`} aria-current={active ? "page" : undefined} title={`${section.label}${isLocked(section.href) ? " — active session and semester required" : ""}`} className={cls}>
                  <Icon size={18} aria-hidden />
                  {isLocked(section.href) && <LockKeyhole size={10} className="absolute right-0 bottom-0 text-amber-600" aria-hidden />}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-label={`${section.label} (expands the sidebar)`}
                  title={section.label}
                  onClick={() => {
                    setOpenSections((current) => ({ ...current, [section.label]: true }));
                    onToggleCollapsed?.();
                  }}
                  className={cls}
                >
                  <Icon size={18} aria-hidden />
                </button>
              )}
            </Fragment>
          );
        })}
      </nav>
      <div className="flex shrink-0 flex-col items-center border-t border-gray-100 py-3">
        <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" title="Expand sidebar" aria-expanded={false} className={`flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 ${focusRing}`}>
          <PanelLeftOpen size={18} aria-hidden />
        </button>
        <AkadverseMark size={25} onDark={dark}/>
      </div>
    </div>
  );

  return (
    <>
      {rail}
      <div className={`flex h-full flex-col ${collapsed ? "lg:hidden" : ""}`}>
        <nav aria-label="E-Learning" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3 lg:pt-4">
          {backLink && <SidebarBackLink href={backLink.href} label={backLink.label} />}
          {sections.map((section, index) => {
            const heading = headingFor(index);
            return (
              <Fragment key={section.label}>
                {heading && <p className="px-3 pt-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{heading}</p>}
                {renderSection(section)}
              </Fragment>
            );
          })}
        </nav>

        {onToggleCollapsed && (
          <div className="flex shrink-0 items-center gap-2 border-t border-gray-100 p-3"><AkadverseMark size={27} onDark={dark}/><span className="text-base font-bold text-gray-900">AkadVerse</span>
            <button type="button" onClick={onToggleCollapsed} aria-expanded aria-label="Collapse sidebar" title="Collapse sidebar" className={`${row} ${rowIdle} hidden justify-end lg:flex`}>
              <PanelLeftClose size={18} aria-hidden className={iconIdle} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
