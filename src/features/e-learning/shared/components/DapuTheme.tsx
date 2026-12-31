"use client";
import { useMemo, type ReactNode } from "react";
import { ServerDarkContext, useThemePreference } from "@/hooks/use-theme-preference";
import { ThemeContext } from "@/features/institution-admin/components/theme";
export default function DapuTheme({ initialDark, children }: { initialDark: boolean; children: ReactNode }) {
  const { isDarkMode: dark, setIsDarkMode: setDark } = useThemePreference(initialDark);
  const value = useMemo(() => ({ dark, setDark }), [dark, setDark]);
  return <ServerDarkContext value={initialDark}><ThemeContext value={value}><div className="dapu-theme min-h-screen bg-surface" data-theme={dark ? "dark" : "light"}>{children}</div></ThemeContext></ServerDarkContext>;
}
