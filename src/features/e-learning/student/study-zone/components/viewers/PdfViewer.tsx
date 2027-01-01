"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { requestDocumentUrl } from "@/features/e-learning/student/study-zone/components/office/document-access";
import { LoadError, PageSkeleton } from "@/features/e-learning/student/study-zone/components/viewers/ViewerStates";
import { ZOOM_MAX, ZOOM_MIN, ZOOM_STEP, clampZoom, usePinchZoom } from "@/features/e-learning/student/study-zone/components/viewers/usePinchZoom";
import { useArrowPaging } from "@/features/e-learning/student/study-zone/components/viewers/useArrowPaging";
import type { StudyDocument } from "@/services/e-learning/learning-materials/study-zone.service";

export default function PdfViewer({ doc }: { doc: StudyDocument }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [zoom, setZoom] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  // The pages' scroll area (a callback ref: it only exists once the PDF has loaded). Pinch / Ctrl+wheel zooms it.
  const [pages, setPages] = useState<HTMLDivElement | null>(null);
  usePinchZoom(pages, zoom, setZoom);
  // ← / → jump to the previous / next page. "Current" is the last page whose top has passed a third of the way down;
  // ← from part-way down a page first returns to that page's top.
  const turnPage = (direction: -1 | 1) => {
    if (!pages) return;
    const all = Array.from(pages.querySelectorAll<HTMLElement>("[data-page]"));
    if (all.length === 0) return;
    const line = pages.scrollTop + pages.clientHeight / 3;
    let current = 0;
    all.forEach((el, i) => { if (el.offsetTop <= line) current = i; });
    const pageTop = (i: number) => all[i].offsetTop - 16;
    const target = direction === -1 && pages.scrollTop > pageTop(current) + 8 ? current : Math.min(all.length - 1, Math.max(0, current + direction));
    pages.scrollTo({ top: pageTop(target), behavior: "smooth" });
  };
  useArrowPaging(() => turnPage(-1), () => turnPage(1));
  const [width, setWidth] = useState(600);
  useEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(100, entry.contentRect.width - 32)));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let cancelled = false;
    let task: ReturnType<typeof import("pdfjs-dist").getDocument> | undefined;
    (async () => {
      const lib = await import("pdfjs-dist");
      lib.GlobalWorkerOptions.workerSrc = "/api/e-learning/pdfjs/build/pdf.worker.min.mjs";
      const url = await requestDocumentUrl(doc.id, true);
      if (cancelled) return;
      task = lib.getDocument({ url, cMapUrl: "/api/e-learning/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/api/e-learning/pdfjs/standard_fonts/", wasmUrl: "/api/e-learning/pdfjs/wasm/", isEvalSupported: false });
      const loaded = await task.promise;
      if (!cancelled) setPdf(loaded);
    })().catch(() => { if (!cancelled) setError("This PDF couldn't be rendered. Retry or use Open in new tab."); });
    return () => { cancelled = true; void task?.destroy(); };
  }, [doc.id, attempt]);
  return <div ref={root} className="absolute inset-0 flex flex-col">
    <div data-capture-exclude className="flex justify-center gap-3 bg-white p-1 text-xs">
      <button type="button" aria-label="Zoom out" title="Zoom out (or pinch)" disabled={zoom <= ZOOM_MIN} onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}>−</button>
      <span className="min-w-[2.75rem] text-center tabular-nums">{Math.round(zoom * 100)}%</span>
      <button type="button" aria-label="Zoom in" title="Zoom in (or pinch)" disabled={zoom >= ZOOM_MAX} onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}>+</button>
    </div>
    {error ? <LoadError message={error} onRetry={() => { setError(null); setPdf(null); setAttempt((n) => n + 1); }} /> : !pdf ? <PageSkeleton label={`Loading ${doc.title}`} /> : <div ref={setPages} className="relative min-h-0 flex-1 space-y-4 overflow-auto p-4" aria-label={`${doc.title}, PDF pages`}>
      {Array.from({ length: pdf.numPages }, (_, i) => <PdfPage key={i} pdf={pdf} number={i + 1} width={width * zoom} />)}
    </div>}
  </div>;
}

function PdfPage({ pdf, number, width }: { pdf: PDFDocumentProxy; number: number; width: number }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [ratio, setRatio] = useState(1.414);
  const [error, setError] = useState(false);
  // The page box follows `width` immediately (the current bitmap just stretches), but the canvas is only redrawn once
  // the width has settled — so pinching, zooming or dragging the panel divider doesn't re-render every page per frame.
  const [renderWidth, setRenderWidth] = useState(width);
  useEffect(() => {
    if (renderWidth === width) return;
    const timer = setTimeout(() => setRenderWidth(width), 150);
    return () => clearTimeout(timer);
  }, [width, renderWidth]);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "600px" });
    if (wrapper.current) observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let render: RenderTask | undefined;
    const target = canvas.current!;
    target.removeAttribute("data-pdf-ready");
    (async () => {
      const page = await pdf.getPage(number);
      if (cancelled) return;
      const natural = page.getViewport({ scale: 1 });
      setRatio(natural.height / natural.width);
      const scale = renderWidth / natural.width;
      const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1), Math.sqrt(16_000_000 / (renderWidth * renderWidth * natural.height / natural.width)));
      const viewport = page.getViewport({ scale: scale * dpr });
      target.width = Math.ceil(viewport.width);
      target.height = Math.ceil(viewport.height);
      render = page.render({ canvas: target, viewport });
      await render.promise;
      if (!cancelled) { target.dataset.pdfReady = "true"; setError(false); }
    })().catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; render?.cancel(); target.removeAttribute("data-pdf-ready"); };
  }, [pdf, number, renderWidth, visible]);
  return <div ref={wrapper} data-page={number} className="relative mx-auto bg-white shadow" style={{ width, height: width * ratio }}>
    <canvas ref={canvas} aria-label={`Page ${number}`} className="h-full w-full" />
    {error && <p role="alert" className="absolute inset-0 bg-white p-4 text-sm text-red-800">Page {number} could not be rendered. Reopen the document to retry.</p>}
  </div>;
}
