// src/features/admin/components/AdminShell.tsx
//
// The admin area's responsive frame, built the same way as the E-Learning shell
// (src/features/e-learning/shared/components/Shell.tsx) so both portals look and behave alike:
//   - a fixed top bar: menu button (below `lg`), "Akadverse" + "Admin" label on the left; the notification bell and
//     "Sign out" on the right;
//   - below `lg` the sidebar is an off-canvas drawer; from `lg` it is a sticky column that collapses to an icon rail
//     (the choice is kept in a cookie, read by Layout.tsx so the first paint already matches).
// Layout only: every admin page and API is still gated server-side by requireSuperAdmin().
//
// Stacking order: header z-10, mobile backdrop z-20, mobile drawer z-30; from `lg` the sidebar is z-20.

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, Menu, X } from "lucide-react";
import AdminDomainSidebar from "@/features/admin/components/AdminDomainSidebar";
import AdminNotificationBell from "@/features/admin/components/AdminNotificationBell";
import { ADMIN_SIDEBAR_COOKIE } from "@/features/admin/components/domains";

export default function AdminShell({ initialCollapsed = false, children }: { initialCollapsed?: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${ADMIN_SIDEBAR_COOKIE}=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
  };

  // The drawer is remembered together with the path it was opened on, so navigating anywhere closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

  // Escape closes the drawer; lock page scroll while it is open on small screens.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenedOn(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="admin-shell min-h-screen bg-gray-50">
      <header className="fixed top-0 inset-x-0 z-10 h-16 bg-white border-b border-gray-100">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setOpenedOn(open ? null : pathname)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="admin-nav"
              className="lg:hidden -ml-1 p-2 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            {/* "/" is dispatched by src/proxy.ts: a platform-only admin lands back on the admin dashboard, an admin who is
                also an institution member goes to their own workspace. */}
            <Link
              href="/"
              prefetch={false}
              onClick={() => setOpenedOn(null)}
              aria-label="AkadVerse — go to your dashboard"
              className="font-semibold text-gray-900 tracking-tight rounded-md px-1 -mx-1 py-1 hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Akadverse
            </Link>
            <span className="hidden sm:inline text-xs font-medium text-gray-500 border-l border-gray-200 pl-3">Admin</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <AdminNotificationBell />
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Sign out"
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-500 hover:text-gray-900 transition"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {open && <div className="fixed inset-0 top-16 z-20 bg-black/30 lg:hidden" onClick={() => setOpenedOn(null)} aria-hidden />}

      <div className="pt-16 max-w-[1600px] mx-auto lg:flex">
        <aside
          id="admin-nav"
          className={`fixed top-16 bottom-0 left-0 z-30 flex w-64 max-w-[85vw] flex-col overflow-hidden bg-white border-r border-gray-100 transition-transform duration-200
            lg:sticky lg:z-20 lg:h-[calc(100dvh-4rem)] lg:self-start lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:bg-transparent lg:transition-[width]
            ${collapsed ? "lg:w-16 lg:border-r" : "lg:w-64 lg:border-0"}
            ${open ? "translate-x-0" : "-translate-x-full max-lg:invisible"}`}
        >
          <AdminDomainSidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
        </aside>
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
