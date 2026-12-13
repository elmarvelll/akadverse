"use client";

// ← / → page through the open document (PDF pages, PowerPoint slides) from anywhere on the Study Zone page.
//
// Only one viewer is mounted at a time, so a window listener is unambiguous. Arrow keys are left alone wherever they
// already mean something: typing (inputs, the document dropdown, Stewart's message box), the week tabs, the panel
// divider, and screenshot capture (data-capture-overlay). Modifier combos (⌥/⌘/Ctrl/Shift + arrow) are also left to
// the browser and OS.

import { useEffect } from "react";

const ARROWS_ALREADY_USED =
  "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role=tablist], [role=separator], [role=slider], [role=listbox], [role=menu], [data-capture-overlay]";

export function useArrowPaging(onPrevious: () => void, onNext: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest(ARROWS_ALREADY_USED)) return;
      e.preventDefault();
      if (e.key === "ArrowLeft") onPrevious();
      else onNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onPrevious, onNext]);
}
