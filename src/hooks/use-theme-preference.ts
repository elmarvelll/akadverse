// src/hooks/use-theme-preference.ts
//
// Light or dark, one choice for every part of the app that has both: the sign-in pages, university onboarding and the
// institution admin area. Changing it in one changes it in the others, also in other open tabs.
//
// Follows the device's light/dark setting. The toggle saves a choice only while
// it differs from the device; toggling back to match forgets it, so the pages
// follow the device again.
//
// The theme last shown is also kept in a cookie, only so the server can send a page already in the right colours.

import { createContext, use, useCallback, useEffect, useSyncExternalStore } from "react";
import { THEME_COOKIE } from "@/utils/theme-cookie";

const THEME_STORAGE_KEY = "akadverse-theme";
const THEME_EVENT = "akadverse-theme-change";

const deviceIsDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

// The saved choice, or the OS setting when nothing has been saved. Browser-only, so it is never used for the server render.
function readDark(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light") return false;
    if (saved === "dark") return true;
  } catch {
    // storage blocked (private mode etc.): fall back to the OS setting
  }
  return deviceIsDark();
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", onChange); // another tab changed it
  window.addEventListener(THEME_EVENT, onChange); // this tab changed it
  media.addEventListener("change", onChange); // the OS setting changed (only matters while nothing is saved)
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}

/** What the server sent, for components inside a page's frame that also use the hook (the onboarding steps). */
export const ServerDarkContext = createContext(true);

// The server render (and React's first client render while hydrating) uses what the server chose, so they are identical and there is no
// hydration mismatch; the visitor's real preference is applied right after. A page that reads THEME_COOKIE on the server passes it. Reading it with useSyncExternalStore instead of
// "setState inside an effect" also avoids a second render pass and stays correct if the preference changes elsewhere.
export function useThemePreference(fromServer?: boolean) {
  const inFrame = use(ServerDarkContext);
  const serverDark = fromServer ?? inFrame;
  const isDarkMode = useSyncExternalStore(subscribe, readDark, () => serverDark);

  useEffect(() => {
    document.cookie = `${THEME_COOKIE}=${readDark() ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
  }, [isDarkMode]);

  // Same shape as a useState setter (a value or an updater), so callers are unchanged.
  const setIsDarkMode = useCallback((next: boolean | ((current: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(readDark()) : next;
    try {
      if (value === deviceIsDark()) window.localStorage.removeItem(THEME_STORAGE_KEY);
      else window.localStorage.setItem(THEME_STORAGE_KEY, value ? "dark" : "light");
    } catch {
      // ignore: the choice just won't persist
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  return { isDarkMode, setIsDarkMode } as const;
}
