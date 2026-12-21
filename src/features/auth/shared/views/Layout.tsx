// src/features/auth/shared/views/Layout.tsx
//
// Shared by login, sign-up and forgot password. The frame lives here and not in each page so the picture and theme toggle
// stay mounted when moving between them; only the form changes. "(auth)" is a route group, so it isn't part of the URL.

import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth/shared/components/AuthShell";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
