// src/features/e-learning/shared/layouts/views/Layout.tsx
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
import Link from "next/link";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/service-error";
import { requireElearningSession, isElearningRole } from "@/services/e-learning/shared/auth";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { ensureStudentProfile } from "@/services/e-learning/student-management/student-records";
import Shell from "@/features/e-learning/shared/components/Shell";
import { SIDEBAR_COOKIE } from "@/features/e-learning/shared/components/nav-config";
import { THEME_COOKIE } from "@/utils/theme-cookie";

export default async function ElearningLayout({ children }: { children: React.ReactNode }) {
  // Signed out -> /login. Signed in but without E-Learning access (e.g. the institution hasn't had E-Learning switched on
  // yet, or the membership/role no longer matches) -> say so, instead of bouncing a signed-in user to the login page.
  let session: Awaited<ReturnType<typeof requireElearningSession>> | null = null;
  let unavailable: string | null = null;
  try {
    session = await requireElearningSession();
  } catch (error) {
    if (error instanceof ServiceError && error.status === 403) unavailable = error.message;
  }
  if (unavailable) return <ElearningUnavailable message={unavailable} />;
  // requireElearningSession already throws unless isElearningRole(role) —
  // this re-check just narrows the type for TypeScript below rather than
  // asserting anything new.
  if (!session || !isElearningRole(session.user.role)) {
    redirect("/login");
  }

  const role = session.user.role;
  // A student account with no academic record (its programme and level) can't use any page here, so say that instead of
  // letting each page fail.
  if (role === "student") {
    const ctx = await requireAcademicContext(["student"]).catch((error) => { if (error instanceof ServiceError && error.status === 403) return null; throw error; });
    // Someone who signed up before the school's academic session was set gets their record here, once it is.
    if (ctx && !(await ensureStudentProfile(ctx.db, session.user.id))) {
      const listed = await ctx.db.studentRecord.findFirst({ where: { userId: session.user.id }, select: { id: true } });
      if (listed) return <ElearningUnavailable message="Your university hasn't set up its academic session yet. E-Learning opens here as soon as it does. You can use the rest of AkadVerse in the meantime." />;
      return <ElearningUnavailable message="Your account has no programme or level at your university yet. To add them, sign out and sign up again with the same email. You keep this account and its password." />;
    }
  }
  const isLevelAdviser =
    role === "faculty"
      // Without a ready school workspace there is no adviser menu to show.
      ? ((await (await requireAcademicContext(["faculty"]).catch(() => null))?.db.facultyProfile.findUnique({ where: { userId: session.user.id } }))?.isLevelAdviser ?? false)
      : false;

  // The desktop sidebar's collapsed/expanded choice, read here so the first paint already matches it (no flash).
  const saved = await cookies();
  const sidebarCollapsed = saved.get(SIDEBAR_COOKIE)?.value === "collapsed";
  const dapu = role === "dapu" ? await requireAcademicContext(["dapu"]) : null;

  return (
    <Shell role={role} actualRole={dapu?.actualRole} capabilities={dapu?.capabilities} name={session.user.firstName || session.user.name} notificationIdentity={`${session.user.id}:${session.user.institutionId ?? ""}:${role}`} isLevelAdviser={isLevelAdviser} initialCollapsed={sidebarCollapsed} initialDark={role === "dapu" && saved.get(THEME_COOKIE)?.value === "dark"}>
      {children}
    </Shell>
  );
}

function ElearningUnavailable({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-gray-900">E-Learning isn&apos;t available yet</h1>
        <p className="mt-3 text-sm text-gray-500">{message}</p>
        {/* "/" is dispatched by src/proxy.ts to the signed-in user's own dashboard. */}
        <Link href="/" prefetch={false} className="mt-6 inline-flex rounded-lg bg-[#386df7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2d5bf2]">
          Back to your dashboard
        </Link>
      </div>
    </main>
  );
}
