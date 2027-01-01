// src/types/next-auth.d.ts
//
// NextAuth's built-in `Session` and `JWT` types don't know about the custom
// fields we attach in the `jwt`/`session` callbacks (src/auth.ts): `id`,
// `role` (for role-based home-route redirects, see src/proxy.ts),
// `firstName` (so the dashboard can greet the user without a second fetch —
// see src/context/AuthContext.tsx), and `authAt` (when an admin signed in;
// admin sessions end 12 hours later). Admin access is the `super_admin` role,
// rechecked by src/lib/admin.ts#requireSuperAdmin. This file uses TypeScript's
// "declaration merging" to extend those interfaces so all of these
// type-check everywhere else in the app instead of requiring `as any`
// casts.

import "next-auth";
import "next-auth/jwt";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      firstName: string;
      role: Role;
      institutionId?: string | null;
      /** Staff waiting for approval (or refused): they see only the waiting page. */
      staffPending?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    institutionId?: string | null;
    id: string;
    firstName: string;
    role: Role;
    authAt?: number;
    staffPending?: boolean;
  }
}
