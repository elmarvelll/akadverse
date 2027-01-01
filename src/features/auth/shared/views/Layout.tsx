// src/features/auth/shared/views/Layout.tsx
//
// Shared by login, sign-up and forgot password. The frame lives here and not in each page so the picture and theme toggle
// stay mounted when moving between them; only the form changes. "(auth)" is a route group, so it isn't part of the URL.

import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AuthShell } from "@/features/auth/shared/components/AuthShell";
import { THEME_COOKIE } from "@/utils/theme-cookie";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  // Read here so the page arrives in the visitor's theme, with no flash of the other one. Dark on a first visit.
  const initialDark = (await cookies()).get(THEME_COOKIE)?.value !== "light";
  return <AuthShell initialDark={initialDark}>{children}</AuthShell>;
}
