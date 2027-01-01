"use client";

// Trackpad pinch-to-zoom for the Study Zone document viewers (PDF, PowerPoint, Word), plus Ctrl/⌘+wheel with a mouse.
//
// Browsers report a pinch two different ways:
//   - Chrome, Edge, Firefox: `wheel` events with ctrlKey set (deltaY < 0 = pinch out).
//   - Safari: its own `gesturestart` / `gesturechange` / `gestureend` events carrying a cumulative `scale`.
// Both are handled; while a Safari gesture is running, ctrl+wheel is ignored so the zoom is never applied twice.
// The listeners are non-passive so the pinch zooms the document instead of the whole page.
//
// The point under the pointer stays put: before each zoom step the scroll position is recorded in "unzoomed" content
// coordinates and restored after the new size has been laid out (useLayoutEffect, before paint).

import { useEffect, useLayoutEffect, useRef } from "react";

export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 3;
export const ZOOM_STEP = 0.25; // the − / + buttons
export const clampZoom = (zoom: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(zoom * 100) / 100));

type SafariGestureEvent = UIEvent & { scale: number; clientX: number; clientY: number };
type Anchor = { x: number; y: number; contentX: number; contentY: number };

// `scroller` is the element that scrolls the document (pass it from a callback ref, so the listeners attach once the
// document has actually rendered). `zoom` / `setZoom` are the viewer's own zoom state.
export function usePinchZoom(scroller: HTMLElement | null, zoom: number, setZoom: (zoom: number) => void) {
  const zoomRef = useRef(zoom);
  const anchor = useRef<Anchor | null>(null);

  useLayoutEffect(() => {
    zoomRef.current = zoom;
    const a = anchor.current;
    if (!a || !scroller) return;
    anchor.current = null;
    scroller.scrollTo({ left: a.contentX * zoom - a.x, top: a.contentY * zoom - a.y, behavior: "instant" });
  }, [zoom, scroller]);

  useEffect(() => {
    if (!scroller) return;
    const zoomTo = (next: number, clientX: number, clientY: number) => {
      const from = zoomRef.current;
      const to = clampZoom(next);
      if (to === from) return;
      const box = scroller.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      anchor.current = { x, y, contentX: (scroller.scrollLeft + x) / from, contentY: (scroller.scrollTop + y) / from };
      zoomRef.current = to;
      setZoom(to);
    };

    let gesturing = false;
    let gestureStart = 1;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (gesturing) return;
      // Trackpad pinches send small deltas; a mouse wheel notch is ~100, so cap it to a sensible step.
      const delta = Math.max(-25, Math.min(25, e.deltaY));
      zoomTo(zoomRef.current * Math.exp(-delta * 0.01), e.clientX, e.clientY);
    };
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gesturing = true;
      gestureStart = zoomRef.current;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as SafariGestureEvent;
      zoomTo(gestureStart * g.scale, g.clientX, g.clientY);
    };
    const onGestureEnd = (e: Event) => {
      e.preventDefault();
      gesturing = false;
    };

    scroller.addEventListener("wheel", onWheel, { passive: false });
    scroller.addEventListener("gesturestart", onGestureStart, { passive: false });
    scroller.addEventListener("gesturechange", onGestureChange, { passive: false });
    scroller.addEventListener("gestureend", onGestureEnd, { passive: false });
    return () => {
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("gesturestart", onGestureStart);
      scroller.removeEventListener("gesturechange", onGestureChange);
      scroller.removeEventListener("gestureend", onGestureEnd);
    };
  }, [scroller, setZoom]);
}
