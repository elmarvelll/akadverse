// src/features/admin/views/Layout.tsx
//
// The Admin area's shell — AdminShell (top bar with the notification bell + the domain sidebar, styled like the
// E-Learning portal), shared by every admin page regardless of domain. This is the "central point" an admin lands in
// for oversight across the platform (see docs/features/admin/README.md). Layout-only, same convention as
// every other admin layout in this app: it renders no data and enforces nothing itself — every domain's own API calls
// are still gated server-side by requireSuperAdmin() regardless of how this URL is reached.

import { cookies } from "next/headers";
import AdminShell from "@/features/admin/components/AdminShell";
import { ADMIN_SIDEBAR_COOKIE } from "@/features/admin/components/domains";

export default async function AdminAreaLayout({ children }: { children: React.ReactNode }) {
  // Read server-side so the first paint already has the sidebar collapsed/expanded as the admin left it.
  const initialCollapsed = (await cookies()).get(ADMIN_SIDEBAR_COOKIE)?.value === "collapsed";
  return <AdminShell initialCollapsed={initialCollapsed}>{children}</AdminShell>;
}
