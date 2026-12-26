"use client";
// The institution admin area's frame: a full-height sidebar, and a top bar with a breadcrumb (Akadverse > the page),
// search, the account menu, notifications and help. Below `lg` the sidebar is a drawer.
// Layout only: every page and API checks the admin on the server.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu } from "lucide-react";
import { Toaster } from "@/components/toast";
import { useThemePreference } from "@/hooks/use-theme-preference";
import AccountMenu from "./AccountMenu";
import HelpButton from "./HelpButton";
import InstitutionAdminSidebar, { type Stage } from "./InstitutionAdminSidebar";
import NotificationBell from "./NotificationBell";
import TopBarSearch from "./TopBarSearch";
import { ThemeContext } from "./theme";
import { INSTITUTION_SIDEBAR_COOKIE, PAGE_HREF, PAGE_LABEL, type InstitutionAdminPageKey } from "./pages";

const pageKeys = Object.keys(PAGE_HREF) as InstitutionAdminPageKey[];

export default function InstitutionAdminShell({ institutionName, logo = null, stage, adminName, initialCollapsed, initialDark = false, children }: {
  institutionName: string; logo?: string | null; stage: Stage; adminName: string; initialCollapsed: boolean; initialDark?: boolean; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title = PAGE_LABEL[pageKeys.find((key) => PAGE_HREF[key] === pathname) ?? "overview"];
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  function toggleCollapsed() {
    setCollapsed(!collapsed);
    document.cookie = `${INSTITUTION_SIDEBAR_COOKIE}=${collapsed ? "expanded" : "collapsed"}; path=/; max-age=31536000; samesite=lax`;
  }

  const { isDarkMode: dark, setIsDarkMode: setDark } = useThemePreference(initialDark);
  const theme = useMemo(() => ({ dark, setDark }), [dark, setDark]);

  // The drawer is remembered with the path it was opened on, so going to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpenedOn(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <ThemeContext value={theme}>
    <div data-theme={dark ? "dark" : "light"} className="institution-admin admin-shell min-h-screen bg-surface lg:flex">
      {open && <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setOpenedOn(null)} aria-hidden />}
      <aside id="institution-admin-nav" className={`fixed inset-y-0 left-0 z-30 w-72 max-w-[85vw] border-r border-gray-200 bg-gray-50 transition-transform duration-200
        lg:sticky lg:top-0 lg:z-20 lg:h-dvh lg:shrink-0 lg:translate-x-0 lg:transition-[width] ${collapsed ? "lg:w-[72px]" : "lg:w-[248px]"} ${open ? "translate-x-0" : "-translate-x-full max-lg:invisible"}`}>
        <InstitutionAdminSidebar institutionName={institutionName} logo={logo} stage={stage} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} onClose={() => setOpenedOn(null)} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between gap-2 border-b border-gray-200 bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button type="button" onClick={() => setOpenedOn(pathname)} aria-label="Open menu" aria-expanded={open} aria-controls="institution-admin-nav" className="-ml-1 rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"><Menu size={20} aria-hidden /></button>
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex min-w-0 items-center gap-2 text-[15px] sm:text-base">
                <li className="hidden shrink-0 items-center gap-2 sm:flex">
                  <Link href={PAGE_HREF.overview} className="rounded text-gray-500 transition-colors hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">Akadverse</Link>
                  <ChevronRight size={16} aria-hidden className="text-gray-400" />
                </li>
                <li className="min-w-0"><h1 aria-current="page" className="truncate font-semibold text-gray-900">{title}</h1></li>
              </ol>
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <TopBarSearch />
            <AccountMenu name={adminName} />
            <NotificationBell />
            <HelpButton />
          </div>
        </header>
        <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-11">{children}</main>
      </div>
      <Toaster />
    </div>
    </ThemeContext>
  );
}
