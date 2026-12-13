// src/app/e-learning/layout.tsx
//
// The common E-Learning shell every role's pages render inside (AGENTS.md
// §10): fixed Header + role-specific Sidebar + main content area. src/proxy.ts
// already redirects unauthenticated visitors and blocks a mismatched
// "/e-learning/<role>/..." segment before a request even reaches here —
// this layout re-checks server-side anyway (AGENTS.md §34: never rely on
// the URL, and defense in depth against proxy being bypassed or changed
// later).
//
// Only plain, serializable values (role, isLevelAdviser, name) cross from
// this server component into Sidebar ("use client") — the nav tree itself
// (nav-config.ts, which carries lucide-react icon *components*, i.e.
// functions) is picked inside Sidebar instead of being built here and
// passed down: React server->client props must be plain data, and a
// component reference isn't ("Functions cannot be passed directly to
// Client Components").

import { cookies } from "next/headers";
import { Google_Sans } from "next/font/google";
import { redirect } from "next/navigation";
import { requireElearningSession, isElearningRole } from "@/services/e-learning/shared/auth";
import { elearningDb } from "@/lib/db/elearning";
import Shell from "./_components/Shell";
import { SIDEBAR_COOKIE } from "./_components/nav-config";

// E-Learning's typeface (self-hosted by next/font, no request to Google at runtime). Only this section uses it; the
// rest of the app keeps the root layout's font. Weights are capped in globals.css (.elearning-shell) so nothing renders
// heavier than 600.
const googleSans = Google_Sans({ subsets: ["latin"], weight: "variable", display: "swap" });

export default async function ElearningLayout({ children }: { children: React.ReactNode }) {
  const session = await requireElearningSession().catch(() => null);
  // requireElearningSession already throws unless isElearningRole(role) —
  // this re-check just narrows the type for TypeScript below rather than
  // asserting anything new.
  if (!session || !isElearningRole(session.user.role)) {
    redirect("/login");
  }

  const role = session.user.role;
  const isLevelAdviser =
    role === "faculty"
      ? ((await elearningDb.facultyProfile.findUnique({ where: { userId: session.user.id } }))?.isLevelAdviser ?? false)
      : false;

  // The desktop sidebar's collapsed/expanded choice, read here so the first paint already matches it (no flash).
  const sidebarCollapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === "collapsed";

  return (
    <div className={googleSans.className}>
      <Shell role={role} name={session.user.firstName || session.user.name} isLevelAdviser={isLevelAdviser} initialCollapsed={sidebarCollapsed}>
        {children}
      </Shell>
    </div>
  );
}
