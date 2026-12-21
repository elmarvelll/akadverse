// src/app/admin/_components/AdminMainMenu.tsx
//
// The admin-only equivalent of a normal nav menu — every tab here is
// server-side gated by requireAdmin() on its own API calls regardless of
// how the URL is reached; this menu is navigation only, never the
// security boundary. See documentation/features/marketplace/systems/admin-system.md.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/super-admin/marketplace", label: "Overview" },
  { href: "/super-admin/marketplace/users", label: "Users" },
  { href: "/super-admin/marketplace/verifications", label: "Verifications" },
  { href: "/super-admin/marketplace/disputes", label: "Disputes" },
  { href: "/super-admin/marketplace/events", label: "Events" },
  { href: "/super-admin/marketplace/fines", label: "Fines" },
  { href: "/super-admin/marketplace/businesses", label: "Businesses" },
  { href: "/super-admin/marketplace/products", label: "Products" },
  { href: "/super-admin/marketplace/reports", label: "Reports" },
  { href: "/super-admin/marketplace/deliveries", label: "Deliveries" },
];

export default function AdminMainMenu() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 mb-6">
      {TABS.map((tab) => {
        // Overview's own href ("/super-admin/marketplace") must only match exactly — every
        // other tab's href is also a prefix of its own nested/dynamic
        // routes (e.g. a future /admin/businesses/[id]), so those match on
        // startsWith.
        const active = tab.label === "Overview" ? pathname === tab.href : pathname.startsWith(tab.href) || (tab.label === "Deliveries" && ["/super-admin/marketplace/delivery-roster", "/super-admin/marketplace/vendor-delivery", "/super-admin/marketplace/delivery-operations", "/super-admin/marketplace/deliverers", "/super-admin/marketplace/dropoffs"].some((prefix) => pathname.startsWith(prefix)));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition ${
              active ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
