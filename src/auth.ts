// src/auth.ts
//
// Central NextAuth configuration, shared by:
//   - the NextAuth API route handler (src/app/api/auth/[...nextauth]/route.ts)
//   - the proxy (src/proxy.ts), which needs to know the same `secret` to
//     verify the session JWT.
//
// Three sign-in methods are configured:
//   1. CredentialsProvider — classic email + password, checked against the
//      `User` table with bcryptjs.
//   2. GoogleProvider — "Continue with Google" / "Sign up with Google".
//      Google signs an EXISTING account in; a new Google user is
//      sent through role/institution selection, institutional domain validation,
//      and OTP verification instead of being auto-created
//      (see the `signIn` callback below).
//   3. AzureADProvider — "Continue with Microsoft". Only configured for a
//      single university tenant. Verified new identities choose an institution
//      and role, then complete the same domain validation and OTP as Google.

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { verifiedMicrosoftIdentity } from "@/services/auth/microsoft-signup/microsoft-identity";
import { createMicrosoftSignupToken } from "@/services/auth/microsoft-signup/microsoft-signup-token";
import { createGoogleSignupToken } from "@/services/auth/google-signup/google-signup-token";
import { hasGoogleCredentials, hasMicrosoftCredentials } from "@/lib/oauth-provider-policy";
import { isAdminRole, adminSessionIsCurrent } from "@/config/dashboard.config";
import { reserveAdminLoginAttempt, lockIfLimitReached, clearAdminLoginFailures } from "@/services/auth/admin-login/lockout";
import { sessionRole, staffAwaitingApproval } from "@/services/e-learning/tenancy/responsibilities";

// Compared against when there is no usable account, so a missing or locked account
// takes about as long to refuse as a wrong password. It matches no password.
const UNUSED_PASSWORD_HASH = "$2b$10$5owyIIbnbaLCSkX7nnhPsegYg37.82Xa1QTirJRr.T6rM8qmEFRjq";

export const authOptions: NextAuthOptions = {
  // Used by NextAuth to sign/encrypt the session JWT. Must be set in .env.
  secret: process.env.NEXTAUTH_SECRET!,

  // We use JWT-based sessions (no separate `Session` table in the DB) —
  // simpler to run since our Prisma schema doesn't define NextAuth's
  // adapter models. The session lasts 30 days before the user needs to
  // sign in again; admin sessions end after 12 hours (see the jwt callback).
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days, in seconds
  },

  // Custom pages: tell NextAuth to render our own /login route instead of
  // its default built-in sign-in page whenever it needs to send someone to
  // sign in (e.g. when middleware redirects an unauthenticated request).
  pages: {
    signIn: "/login",
  },

  providers: [
    // ---- Email + password login ----
    CredentialsProvider({
      name: "Credentials",

      // Declares the fields NextAuth's default sign-in form would render.
      // We don't use that default form (we have our own /login page), but
      // this is still required by the provider's type signature.
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // Called by NextAuth whenever someone submits the credentials form
      // (from our /login page, via signIn("credentials", {...})).
      // Return the user object to log them in, or `null` to reject.
      async authorize(credentials) {
        // Bail out early if either field is missing.
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Normalised the same way every stored email is (trimmed, lower-case), so any casing the person types matches.
        const email = (credentials.email as string).trim().toLowerCase();
        const password = credentials.password as string;

        // Look up the user by their unique email.
        const user = await prisma.user.findUnique({
          where: { email },
        });

        // No account, a disabled account, no password (a Google-only account), or an
        // admin account that is locked or out of attempts: every refusal looks the same
        // to the person signing in. An admin attempt is counted in the database before
        // the password is compared, so simultaneous guesses can't get past the limit.
        const now = new Date();
        const admin = isAdminRole(user?.role);
        if (!user || !user.password || user.disabledAt || (admin && !(await reserveAdminLoginAttempt(user.id, now)))) {
          await bcrypt.compare(password, UNUSED_PASSWORD_HASH);
          return null;
        }

        // Compare the submitted password against the bcrypt hash stored in
        // the database.
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
          if (admin) await lockIfLimitReached(user.id, now);
          return null;
        }
        // This attempt was counted above: a right password clears the count.
        if (admin) await clearAdminLoginFailures(user.id);

        // Returning this object tells NextAuth the login succeeded; these
        // fields become available in the `jwt` callback below as `user`.
        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
        };
      },
    }),

    // ---- Google OAuth login/signup ----
    // Used for both "Continue with Google" (login page) and "Sign up with
    // Google" (signup page) — it's the same provider either way; whether it
    // creates a new user or logs in an existing one is decided in the
    // `signIn` callback below.
    ...(hasGoogleCredentials() ? [GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })] : []),

    // ---- Microsoft (Entra ID) login ----
    // Single-tenant only (see hasMicrosoftCredentials). The profile is
    // mapped from verified email claims; usernames are never email proof. Skip the
    // default Graph profile-photo request we don't use.
    ...(hasMicrosoftCredentials() ? [AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!.trim(),
      idToken: true,
      checks: ["pkce", "state", "nonce"],
      authorization: { params: { scope: "openid profile email", claims: JSON.stringify({ id_token: { email: { essential: true }, xms_edov: { essential: true } } }) } },
      profile(profile) {
        const identity = verifiedMicrosoftIdentity(profile);
        return { id: profile.sub, name: profile.name, email: identity?.email ?? null, image: null };
      },
    })] : []),
  ],

  callbacks: {
    // Claims are set at sign-in and the role is refreshed on every later session
    // read; sensitive operations still recheck the database themselves.
    async jwt({ token, user, account }) {
      // Invalidate cookies issued by the removed passwordless test provider.
      if (token.devLogin) throw new Error("SessionRequired");
      // `user` is only defined on the initial sign-in call, not on later
      // token refreshes.
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: {
            email: user.email.toLowerCase(),
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            disabledAt: true,
            institutionMembership: { select: { institutionId: true, isActive: true, staffStatus: true } },
          },
        });

        // Admins sign in with a password only (the signIn callback refuses Google
        // and Microsoft for them too). A disabled account gets no session.
        if (dbUser?.disabledAt) throw new Error("SessionRequired");
        if (dbUser && isAdminRole(dbUser.role) && account?.provider !== "credentials") throw new Error("SessionRequired");

        if (dbUser) {
          token.institutionId = dbUser.institutionMembership?.institutionId ?? null;
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.name = `${dbUser.firstName} ${dbUser.lastName}`;
          // Kept separately from `name` (which is "First Last") so the UI
          // can greet someone by first name alone without string-splitting.
          token.firstName = dbUser.firstName;
          // Drives the role-based home-route redirect in src/proxy.ts. An appointed HOD is a lecturer
          // whose session acts as "hod" (src/services/e-learning/tenancy/responsibilities.ts).
          token.role = await sessionRole(dbUser);
          token.staffPending = staffAwaitingApproval(dbUser);
          // When this sign-in happened: admin sessions end 12 hours after it.
          token.authAt = Date.now();
        }
      }
      // On every later read, take the role from the database, so a changed role or
      // a disabled account takes effect at once instead of when the cookie expires.
      // A session that signed in at or before sessionsRevokedAt is refused too (a session
      // with no recorded sign-in time counts as before it), so re-enabling an account
      // never brings back a session from before the disable.
      if (!user?.email && token.id) {
        const current = await prisma.user.findUnique({ where: { id: token.id }, select: { id: true, role: true, disabledAt: true, sessionsRevokedAt: true, institutionMembership: { select: { institutionId: true, isActive: true, staffStatus: true } } } });
        if (!current || current.disabledAt) throw new Error("SessionRequired");
        if (current.sessionsRevokedAt && !(typeof token.authAt === "number" && token.authAt > current.sessionsRevokedAt.getTime())) throw new Error("SessionRequired");
        token.role = await sessionRole(current);
        token.staffPending = staffAwaitingApproval(current);
        token.institutionId = current.institutionMembership?.institutionId ?? null;
      }
      if (token.id && isAdminRole(token.role) && !adminSessionIsCurrent(token.authAt)) throw new Error("SessionRequired");
      return token;
    },

    // Runs whenever the session is checked (e.g. useSession() on the
    // client, or getServerSession() on the server). Copies the fields we
    // stored on the JWT into the `session.user` object so the rest of the
    // app can read them.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.firstName = token.firstName as string;
        session.user.role = token.role;
        session.user.staffPending = token.staffPending === true;
        session.user.institutionId = token.institutionId ?? null;
      }
      return session;
    },

    // Existing Google accounts sign in directly; new identities continue through
    // role-aware signup and OTP verification before an account is created.
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const email = user.email?.trim().toLowerCase();
        if (!email) return false; // reject sign-in if Google didn't give us an email
        // Only an email Google itself has verified counts as an identity.
        if ((profile as { email_verified?: boolean } | undefined)?.email_verified !== true) return "/signup?error=google_unverified";

        const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, disabledAt: true } });
        // Admins sign in with email and password only; disabled accounts not at all.
        if (existingUser && (isAdminRole(existingUser.role) || existingUser.disabledAt)) return "/login?error=password_only";
        if (existingUser) return true; // an existing account: a normal session, no OTP again

        // New Google identities choose a role and institution during signup.
        // The signup APIs validate the verified email against that role's current institutional domain.
        // The identity token does not grant a role, staff approval, or admin access.
        const nameParts = user.name?.trim().split(/\s+/) ?? [];
        const token = await createGoogleSignupToken({ email, firstName: nameParts[0] ?? "", lastName: nameParts.slice(1).join(" ") });
        return `/signup?google=${encodeURIComponent(token)}`;
      }

      if (account?.provider === "azure-ad") {
        const identity = verifiedMicrosoftIdentity(profile);
        if (!identity) return "/signup?error=microsoft_unverified";
        // The validated ID-token email is authoritative, never a typed email or username.
        user.email = identity.email;
        const existingUser = await prisma.user.findUnique({ where: { email: identity.email }, select: { id: true, role: true, disabledAt: true } });
        if (existingUser && (isAdminRole(existingUser.role) || existingUser.disabledAt)) return "/login?error=password_only";
        if (existingUser) return true;
        const token = await createMicrosoftSignupToken(identity);
        return `/signup?microsoft=${encodeURIComponent(token)}`;
      }

      // Returning true allows the sign-in to proceed.
      return true;
    },
  },
};
