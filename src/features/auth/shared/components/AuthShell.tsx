// src/features/auth/shared/components/AuthShell.tsx
//
// The frame every auth page renders in (applied once, by app/(auth)/layout.tsx): the page's form, with the theme toggle top right and the
// AuthVisualPanel picture on the right from `lg` up (below that the form takes the full width). /onboard has no picture and lays out its own page. Light/dark comes from the
// shared useThemePreference hook (same key as before).

"use client";

import "./auth.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ServerDarkContext, useThemePreference } from "@/hooks/use-theme-preference";
import { AuthVisualPanel } from "@/components/auth-visual-panel";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({ initialDark = true, children }: { initialDark?: boolean; children: ReactNode }) {
  const { isDarkMode, setIsDarkMode } = useThemePreference(initialDark);
  // For a university's ICT staff, from the sign-up page: at the foot of the form column, out of the students' way.
  const pathname = usePathname();
  const showAddInstitution = pathname === "/signup";
  const ownLayout = pathname === "/onboard";

  return (
    <div className="akv-auth relative min-h-screen w-full" data-theme={isDarkMode ? "dark" : "light"}>
      {ownLayout ? <ServerDarkContext value={initialDark}>{children}</ServerDarkContext> : <>
        <div className="flex min-h-screen min-w-0 flex-col px-5 sm:px-10 lg:w-[51.4%] xl:px-16">
          <main className="flex flex-1 items-center justify-center py-20 sm:py-24">
            <div className="w-full min-w-0 max-w-[440px]">{children}</div>
          </main>
          {showAddInstitution && (
            <footer className="pb-6 text-center text-[13px]">
              <Link href="/onboard" className="akv-link">Add your institution</Link>
            </footer>
          )}
        </div>

        {/* Fixed, so the picture stays in view while a long form (sign-up) scrolls. Decorative only. */}
        <div className="pointer-events-none fixed inset-0 hidden lg:block" aria-hidden="true">
          <AuthVisualPanel isDarkMode={isDarkMode} />
        </div>
      </>}

      {/* Sits on the picture, so it stays put with it; on smaller screens it scrolls away with the page. On /onboard the panel under it stays put. */}
      <div className={`akv-theme-slot absolute inset-x-0 top-0 z-30 ${ownLayout ? "" : "lg:fixed"}`}>
        <ThemeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />
      </div>
    </div>
  );
}

// Page heading used at the top of each form.
export function AuthHeading({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="akv-display text-[30px] sm:text-[34px]">{title}</h1>
      {subtitle && <p className="akv-muted mt-2.5 text-[15px] leading-relaxed">{subtitle}</p>}
    </div>
  );
}
