"use client";
import { Moon, Sun } from "lucide-react";
import { useAdminTheme } from "./theme";
import { secondaryButton } from "./ui";

/** Switches between light and dark, here and on the sign-in and onboarding pages. It names the one it switches to. */
export default function ThemeButton() {
  const { dark, setDark } = useAdminTheme();
  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "Light mode" : "Dark mode"} className={`${secondaryButton} flex items-center gap-2 max-sm:px-3`}>
      <Icon size={17} strokeWidth={1.9} aria-hidden /><span className="max-sm:hidden">{dark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
