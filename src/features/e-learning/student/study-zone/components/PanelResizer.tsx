"use client";

// The draggable divider between the document and Stewart (StudyWorkspace.tsx), plus the hook that owns Stewart's width.
//
// - Drag the divider (mouse, pen or touch) to resize; double-click it, or press Enter while it's focused, to go back to
//   the default split. Arrow keys move it in 24px steps (← widens Stewart, → widens the document).
// - The chosen width is a per-browser convenience kept in localStorage (read through useSyncExternalStore so the
//   server render and hydration agree: no saved width on the server, the saved one right after). Storage can be
//   unavailable (private mode, blocked site data) — then the split simply isn't remembered.
// - The grid clamps the width in CSS as well (StudyWorkspace.tsx), so a width saved on a wide screen can never squeeze
//   the document below its minimum on a narrower one.

import { useRef, useState, useSyncExternalStore, type RefObject } from "react";

const STORAGE_KEY = "elearning:study-zone:stewart-width";
const CHANGE_EVENT = "elearning:stewart-width-change";
export const STEWART_MIN_PX = 256; // 16rem
export const DOCUMENT_MIN_PX = 384; // 24rem
const HANDLE_PX = 12; // the divider's own column (0.75rem)
const KEY_STEP_PX = 24;

function readSaved(): number | null {
  try {
    const value = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value) && value >= STEWART_MIN_PX ? value : null;
  } catch {
    return null;
  }
}

function save(width: number | null) {
  try {
    if (width === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, String(Math.round(width)));
  } catch {
    /* not remembered; the current page still uses it */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Stewart's width in px, or null for the layout's responsive default. `live` follows the pointer mid-drag; `commit`
// stores the final value (null = back to default).
export function useStewartWidth() {
  const saved = useSyncExternalStore(subscribe, readSaved, () => null);
  const [live, setLive] = useState<number | null>(null);
  return {
    width: live ?? saved,
    setLive,
    commit: (width: number | null) => {
      setLive(null);
      save(width);
    },
  };
}

export default function PanelResizer({
  gridRef,
  onLive,
  onCommit,
}: {
  gridRef: RefObject<HTMLElement | null>;
  onLive: (width: number) => void;
  onCommit: (width: number | null) => void;
}) {
  const handleRef = useRef<HTMLDivElement>(null);
  const lastWidth = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [valueNow, setValueNow] = useState<number | undefined>(undefined);

  const maxWidth = () => Math.max(STEWART_MIN_PX, (gridRef.current?.getBoundingClientRect().width ?? 0) - DOCUMENT_MIN_PX - HANDLE_PX);
  const clamp = (width: number) => Math.round(Math.min(maxWidth(), Math.max(STEWART_MIN_PX, width)));
  // Stewart is the element right after the divider; its rendered width is the truth (whatever the default resolved to).
  const currentWidth = () => handleRef.current?.nextElementSibling?.getBoundingClientRect().width ?? STEWART_MIN_PX;

  const endDrag = (target: HTMLDivElement, pointerId: number) => {
    if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
    setDragging(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (lastWidth.current !== null) onCommit(lastWidth.current);
    lastWidth.current = null;
  };

  return (
    <div
      ref={handleRef}
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize the document and Stuart panels"
      aria-valuemin={STEWART_MIN_PX}
      aria-valuenow={valueNow}
      aria-valuetext={valueNow ? `Stuart panel ${valueNow} pixels wide` : undefined}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      onFocus={() => setValueNow(Math.round(currentWidth()))}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        // Keep the resize cursor and stop text selection even when the pointer runs over the document or the chat.
        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";
      }}
      onPointerMove={(e) => {
        if (!dragging || !gridRef.current) return;
        const next = clamp(gridRef.current.getBoundingClientRect().right - e.clientX - HANDLE_PX / 2);
        lastWidth.current = next;
        setValueNow(next);
        onLive(next);
      }}
      onPointerUp={(e) => endDrag(e.currentTarget, e.pointerId)}
      onPointerCancel={(e) => endDrag(e.currentTarget, e.pointerId)}
      onDoubleClick={() => {
        setValueNow(undefined);
        onCommit(null);
      }}
      onKeyDown={(e) => {
        let next: number | null | undefined;
        if (e.key === "ArrowLeft") next = clamp(currentWidth() + KEY_STEP_PX);
        else if (e.key === "ArrowRight") next = clamp(currentWidth() - KEY_STEP_PX);
        else if (e.key === "Enter") next = null;
        if (next === undefined) return;
        e.preventDefault();
        setValueNow(next ?? undefined);
        onCommit(next);
      }}
      className="group relative hidden cursor-col-resize touch-none select-none items-stretch justify-center outline-none @4xl:flex"
    >
      {/* Hairline that lights up on hover / drag / keyboard focus, and a grip in the middle. */}
      <span aria-hidden className={`w-px transition-colors ${dragging ? "bg-blue-500" : "bg-transparent group-hover:bg-blue-300 group-focus-visible:bg-blue-500"}`} />
      <span
        aria-hidden
        className={`absolute top-1/2 h-10 w-1.5 -translate-y-1/2 rounded-full transition-colors ${
          dragging ? "bg-blue-500" : "bg-gray-300 group-hover:bg-blue-400 group-focus-visible:bg-blue-500"
        }`}
      />
    </div>
  );
}
