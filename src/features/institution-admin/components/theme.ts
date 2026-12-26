"use client";
// Light or dark, as the shell shows it (the same choice as the sign-in and onboarding pages: hooks/use-theme-preference.ts).
// The shell puts data-theme on its root; the dark colours are in globals.css.
import { createContext, use } from "react";

export const ThemeContext = createContext<{ dark: boolean; setDark: (dark: boolean) => void }>({ dark: false, setDark: () => {} });
export const useAdminTheme = () => use(ThemeContext);
