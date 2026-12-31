// src/proxy.ts
//
// Route-protection entry point. As of Next.js 16, this replaces the old
// `middleware.ts` convention — Next.js now looks specifically for a file
// named `proxy.ts` (at the project root, or here in `src/` since this
// project uses the src/ layout) exporting a `proxy` function, and runs it
// before every matched request completes. Only one `proxy.ts` is supported
// per project.
//
// This entry point intentionally uses only NextAuth's lightweight JWT helper.
// Full provider configuration and Prisma queries remain behind the server-side
// API/service boundaries, where current membership and resource scope are checked.
// Next.js 16 Proxy uses the server runtime; avoiding database imports here is an
// architectural choice, not an Edge-runtime limitation.
//
// Behavior:
//   - Public pages (/login, /signup) and NextAuth's own endpoints
//     (/api/auth/*) are always allowed through, signed in or not — otherwise
//     nobody could ever reach the login page to sign in.
//   - /api/register is allowed through unauthenticated, since that's how new
//     accounts get created in the first place.
//   - "/" is a dynamic dispatcher, not a real page: a signed-in visitor is
//     immediately redirected to their role's dashboard (see
//     ROLE_HOME_PATHS in src/config/dashboard.config.ts); a signed-out visitor falls through to the
//     normal "redirect to /login" handling further down.
//   - Every other page: if there's no valid session token, redirect to
//     /login (preserving the original URL as `callbackUrl` so we can send
//     the user back there after they sign in).
//   - Every other /api/* route: if there's no valid session token, respond
//     with 401 JSON instead of redirecting — redirecting a `fetch()`/axios
//     call to an HTML login page rarely does anything sensible for an API
//     consumer.

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { dashboardForRole, academicRoleForPath, workspaceRoleForPath, isAdminWorkspacePath, isAdminApiPath, isInstitutionAdminPath, isMemberWorkspacePage, isAdminRole, adminSessionIsCurrent } from "@/config/dashboard.config";
import { DAPU_WORKSPACE_COOKIE, REQUEST_PATH_HEADER, REQUEST_METHOD_HEADER, delegatedRouteAllowed } from "@/lib/academic/dapu-capabilities";

// Page routes that must stay reachable without being signed in.
// /onboard: a university asks to join; /set-password: one-time links for new admins (roles plan, phase 3).
const PUBLIC_PAGE_PATHS = ["/login", "/signup", "/forgot-password", "/onboard", "/set-password"];
// Signed-in staff whose approval is pending or was refused (roles plan, phase 5).
const PENDING_APPROVAL_PATH = "/pending-approval";

// API path prefixes that must stay reachable without being signed in.
// /api/webhooks is Paystack calling us directly (see
// src/app/api/webhooks/paystack/route.ts) — no session cookie to send, it
// authenticates itself via a signature header instead. /api/cron is Vercel
// Cron calling us on schedule (see vercel.json) — same situation, no
// session cookie, authenticated instead via a shared secret checked in
// src/lib/cron-auth.ts.
const PUBLIC_API_PREFIXES = ["/api/auth", "/api/register", "/api/signup", "/api/password-reset", "/api/webhooks", "/api/cron", "/api/onboarding", "/api/set-password"];

// Admin areas belong to the super_admin and institution_admin roles. The role on
// the JWT is only a routing gate; server guards recheck the database every time.

// Marketplace is students-only (AGENTS.md §9) — this is the routing layer
// of that three-level enforcement (nav hides the card; this blocks direct
// navigation; src/lib/marketplace-auth.ts#requireStudent guards individual
// API handlers so they never rely on this proxy check alone).
const MARKETPLACE_PATH_PREFIXES = ["/student/marketplace", "/marketplace", "/api/marketplace"];

// Which E-Learning role each top-level "/e-learning/<role>/..." (or
// "/api/elearning/<role>/...") segment belongs to (AGENTS.md §33/§34) — a
// non-matching signed-in role gets bounced to their own home rather than
// trusting the URL. "/e-learning" with no role segment (or an unrecognized
// one) just falls through to the generic "signed in -> let it through"
// case below, since there's no role-specific gate to apply there.


export async function proxy(request: NextRequest): Promise<NextResponse> {
  const route = request.nextUrl.pathname;
  const forwarded = new Headers(request.headers);
  forwarded.set(REQUEST_PATH_HEADER, route);
  forwarded.set(REQUEST_METHOD_HEADER, request.method);
  const forward = (response: NextResponse) => {
    if (response.headers.get("x-middleware-next") !== "1") return response;
    const next = NextResponse.next({ request: { headers: forwarded } });
    for (const cookie of response.cookies.getAll()) next.cookies.set(cookie);
    return next;
  };
  return forward(await protectRequest(request));
}

async function protectRequest(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const isPublicPage = PUBLIC_PAGE_PATHS.includes(pathname);
  // Exact service callback only. Its route independently requires service credentials
  // and an expiring, conversation-bound RS256 delegation (never a browser user ID).
  if (pathname === "/api/productivity/assistant/service") return NextResponse.next();
  // Local file store (dev only): a signed upload link works without a session, like a Supabase signed upload URL,
  // so a university on /onboard can attach its documents. The route itself refuses a missing or expired signature.
  if (request.method === "PUT" && pathname.startsWith("/api/storage/local/upload/")) return NextResponse.next();
  const isPublicApi = PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (isPublicPage || isPublicApi) {
    return NextResponse.next();
  }

  // Attempt to read and verify the session JWT from the request's cookies.
  // Returns null if there's no cookie, or if it fails signature/expiry
  // verification. Because src/auth.ts's `jwt` callback already stashes
  // `role` on the token, we get it here for free — no extra database call
  // needed inside the proxy.
  let token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Reject existing cookies from the removed passwordless test provider.
  if (token?.devLogin) token = null;

  // Missing or unsupported role claims must authenticate again, not inherit a workspace.
  const homePath = dashboardForRole(token?.role);
  if (token && !homePath) token = null;

  // Admin sessions last 12 hours from a password sign-in made by this release.
  if (token && isAdminRole(token.role) && !adminSessionIsCurrent(token.authAt)) token = null;

  if (token && homePath) {
    // The super admin area and admin APIs: super admins only.
    if (isAdminWorkspacePath(pathname) || isAdminApiPath(pathname)) {
      if (token.role !== "super_admin") {
        return NextResponse.json({ error: "Admin access required." }, { status: 403 });
      }
      return NextResponse.next();
    }
    // The institution admin area: institution admins only.
    if (isInstitutionAdminPath(pathname)) {
      if (token.role === "institution_admin") return NextResponse.next();
      if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Institution admin access required." }, { status: 403 });
      return NextResponse.redirect(new URL(homePath, request.url));
    }
    // Staff waiting for approval (or refused) see only the waiting page (roles plan, phase 5). Their APIs are
    // refused by the services themselves; this keeps them off pages that would only show errors.
    if (token.staffPending) {
      if (pathname === "/" || isMemberWorkspacePage(pathname)) return NextResponse.redirect(new URL(PENDING_APPROVAL_PATH, request.url));
      if (pathname === PENDING_APPROVAL_PATH) return NextResponse.next();
    } else if (pathname === PENDING_APPROVAL_PATH) {
      return NextResponse.redirect(new URL(homePath, request.url));
    }
    // Admins have no student or staff workspace: "/" and workspace pages go to their own area.
    if (isAdminRole(token.role) && (pathname === "/" || isMemberWorkspacePage(pathname))) {
      return NextResponse.redirect(new URL(homePath, request.url));
    }
  }

  // Signed in and hitting "/": dispatch to the role's dashboard instead of
  // rendering a generic homepage.
  if (token && homePath && pathname === "/") {
    return NextResponse.redirect(new URL(homePath, request.url));
  }

  if (token && homePath) {
    // Marketplace is students-only — reject/redirect anyone else who
    // navigates there directly (AGENTS.md §9's "Routing" level).
    const isMarketplacePath = MARKETPLACE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    if (isMarketplacePath && token.role !== "student") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Marketplace is only available to students." }, { status: 403 });
      }
      return NextResponse.redirect(new URL(homePath, request.url));
    }

    // E-Learning: the role in the URL's "/e-learning/<role>/..." (or
    // "/api/elearning/<role>/...") segment must match the signed-in user's
    // actual role (AGENTS.md §33 — "do not rely on the URL itself for
    // security", enforced here rather than trusted).
    const requiredRole = academicRoleForPath(pathname) ?? workspaceRoleForPath(pathname);
    if (requiredRole && token.role !== requiredRole) {
      if (requiredRole === "dapu" && ["faculty", "hod"].includes(String(token.role)) && token.id) {
        const { delegatedDapuAccess } = await import("@/services/institutions/dapu-delegations");
        const grant = await delegatedDapuAccess(String(token.id));
        if (grant && delegatedRouteAllowed(pathname, request.method, grant.capabilities)) {
          const response = NextResponse.next();
          response.cookies.set(DAPU_WORKSPACE_COOKIE, "1", { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/" });
          return response;
        }
      }
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "You don't have access to this." }, { status: 403 });
      }
      return NextResponse.redirect(new URL(homePath, request.url));
    }

    // Selecting the actual staff workspace clears the delegated API context too.
    if(requiredRole&&requiredRole!=="dapu"&&requiredRole===token.role&&request.cookies.has(DAPU_WORKSPACE_COOKIE)){
      const response=NextResponse.next();response.cookies.delete(DAPU_WORKSPACE_COOKIE);return response;
    }
    // Signed in and hitting anything else: let the request through.
    return NextResponse.next();
  }

  // Not signed in and hitting an API route: return a JSON 401 instead of an
  // HTML redirect, since API callers expect JSON, not a redirect chain.
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  // Not signed in and hitting a page: redirect to /login, remembering where
  // they were trying to go so we can send them back after sign-in.
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("callbackUrl", pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

// Run on every request EXCEPT:
//   - Next.js internals (_next/static, _next/image)
//   - favicon.ico
//   - common static file extensions (images, etc.), so requests for assets
//     in /public aren't needlessly redirected/checked.
// Everything else (all pages and all /api/* routes) goes through the
// `proxy` function above, which decides route-by-route whether auth is
// required.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
