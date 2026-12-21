"use client";

// One course's study workspace: week tabs on top of the document viewer, Stuart beside it. The selected week and the
// selected document (by stable id — see study-selection.ts) are the single piece of state everything else follows:
// the tab highlight, the week's document dropdown, the one mounted viewer, and Stuart's "Studying" context.
//
// A week can hold several documents (main note, supplementary reading, worked examples…). Opening a week shows its
// first document; the dropdown lists them all and switching loads exactly that document into the same viewer.
// Changing week never carries a document id across weeks: each week has its own remembered pick, and a pick that no
// longer exists falls back to the week's first document (with a notice).
//
// Layout — sized from the space actually available, so it follows the sidebar's collapsed/expanded state:
//  - Width: the root is a CSS container. Once IT is at least 56rem wide (not the viewport), document and Stuart sit
//    side by side with a draggable divider between them (PanelResizer.tsx). Stuart defaults to 18rem (22rem from a
//    72rem container); dragging sets its width, limited by the grid's minmax() tracks to at least 16rem and to leaving
//    the document at least 24rem. Narrower, they stack, document first, and the divider is hidden.
//  - Height: the document fills the viewport below the course header: 100dvh minus the app header (4rem), <main>'s
//    vertical padding (2rem, 3rem from `sm`), the course header (h-9) and the gap (0.75rem). The PDF scrolls inside
//    its own viewer; the page itself doesn't scroll when side by side.
// The root is `isolate`, so the active tab's small z-index can't escape into the shell's stacking order (header,
// sidebar, mobile drawer).
//
// Full screen (the viewer's full-screen button) takes this whole grid full screen — week tabs, document and Stuart —
// not just the document, so Stuart can come along. It opens document-only; the viewer's "Stuart" button shows or
// hides the panel (it stays mounted while hidden, so the conversation is kept). In full screen the grid fills the
// screen with fixed columns, and keeps a strip of top padding: when the pointer reaches the top of the screen, macOS
// slides its menu bar and the window's title strip (traffic-light buttons) down OVER the full-screen page, which would
// otherwise cover the tabs and the document title.

import { STEWART_MAX_ATTACHMENTS } from "@/lib/stewart/config";
import { useEffect, useRef, useState, useTransition, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, RefreshCw, PanelsTopLeft } from "lucide-react";
import type { StudyCourse, StudyWeek } from "@/services/e-learning/learning-materials/study-zone.service";
import WeekTabs, { WEEK_PANEL_ID, weekTabId } from "@/features/e-learning/student/study-zone/components/WeekTabs";
import DocumentViewer from "@/features/e-learning/student/study-zone/components/DocumentViewer";
import { StatusCard } from "@/features/e-learning/student/study-zone/components/viewers/ViewerStates";
import StuwartPanel from "@/features/e-learning/student/study-zone/components/StuwartPanel";
import LearningJourney from "@/features/e-learning/student/study-zone/components/LearningJourney";
import BackToStudyZone from "@/features/e-learning/student/study-zone/components/BackToStudyZone";
import { Dropdown } from "@/components/dropdown";
import PanelResizer, { useStewartWidth } from "@/features/e-learning/student/study-zone/components/PanelResizer";
import { documentOptionLabels, initialWeek, resolveSelection, type ChosenDocuments } from "@/features/e-learning/student/study-zone/components/study-selection";

import styles from "./study-workspace.module.css";

export default function StudyWorkspace({ course, weeks, learningEnabled = false }: { course: StudyCourse; weeks: StudyWeek[]; learningEnabled?: boolean }) {
  const [studyMode, setStudyMode] = useState(false);
  const [mobilePanel, setMobilePanel] = useState("notes");
  const [notesWidth, setNotesWidth] = useState(50);
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const dragging = useRef(false);
  useEffect(() => {
    if (!studyMode) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Make the surrounding application inaccessible while this viewport workspace is open.
    const siblings: { element: HTMLElement; inert: boolean }[] = [];
    let node: HTMLElement | null = rootRef.current;
    while (node?.parentElement && node !== document.body) {
      for (const sibling of node.parentElement.children) if (sibling !== node && sibling instanceof HTMLElement) {
        siblings.push({ element: sibling, inert: sibling.inert }); sibling.inert = true;
      }
      node = node.parentElement;
    }
    leaveRef.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) { setStudyMode(false); return; }
      if (event.key !== "Tab") return;
      const controls = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = overflow; siblings.forEach(({ element, inert }) => { element.inert = inert; }); document.removeEventListener("keydown", keydown); previousFocus?.focus(); };
  }, [studyMode]);
  const [pendingFiles, setPendingFiles] = useState<Record<string, File[]>>({});
  const [composerKeys, setComposerKeys] = useState<Record<string, string>>({});
  const [referenceCount, setReferenceCount] = useState(0);
  const [captureRequest, setCaptureRequest] = useState(0);
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [activeWeek, setActiveWeek] = useState(() => initialWeek(weeks));
  const [chosenDoc, setChosenDoc] = useState<ChosenDocuments>({});
  const gridRef = useRef<HTMLDivElement>(null);
  const stewartWidth = useStewartWidth();
  const [fullscreen, setFullscreen] = useState(false);
  const [stewartInFullscreen, setStewartInFullscreen] = useState(false);
  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === gridRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      setStewartInFullscreen(false);
      gridRef.current?.requestFullscreen().catch(() => {});
    }
  };
  const showStewart = studyMode || !fullscreen || stewartInFullscreen;

  const { week, document: doc, chosenIsGone } = resolveSelection(weeks, activeWeek, chosenDoc);
  const threadKey = `w${week.weekNumber}-${doc?.id ?? "none"}`;
  const composerKey = composerKeys[threadKey] ?? threadKey;
  const optionLabels = documentOptionLabels(week.documents);
  // Re-reads the course's documents from the server (the lecturer may have added or removed one since this page
  // loaded) without resetting the week, the conversation, or anything else on the page.
  const refreshDocuments = () => startRefresh(() => router.refresh());
  const nextWithMaterial = weeks.find((w) => w.weekNumber > week.weekNumber && w.documents.length > 0) ?? weeks.find((w) => w.documents.length > 0);
  const weeksWithMaterial = weeks.filter((w) => w.documents.length > 0).length;

  return (
    <div ref={rootRef} role={studyMode ? "dialog" : undefined} aria-modal={studyMode || undefined} aria-label={studyMode ? "Study Mode" : undefined} data-panel={mobilePanel} className={studyMode ? `${styles.study} @container` : "isolate @container space-y-3"}>
      {learningEnabled && doc && !studyMode && <LearningJourney key={threadKey} courseId={course.id} documentId={doc.id} weekNumber={week.weekNumber} />}
      <div className={`${styles.workspaceHeading} flex min-h-12 shrink-0 items-center gap-3 py-1`}>
        {!studyMode && <BackToStudyZone />}
        <div className="min-w-0 flex-1">
          <h1 className={`${styles.courseTitle} truncate text-sm font-semibold leading-5 text-gray-900 sm:text-base sm:leading-5`} title={`${course.code} — ${course.title}`}>
            <span className="font-bold text-blue-800">{course.code}</span> — {course.title}
          </h1>
          <p className="mt-1.5 truncate text-xs leading-4 text-gray-700">
            {course.sessionName} · {course.semesterName} · {weeksWithMaterial} of {weeks.length} weeks have material
          </p>
        </div>
        {studyMode ? <button ref={leaveRef} type="button" onClick={() => setStudyMode(false)} className="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800">Leave Study Mode</button> : <button type="button" onClick={() => setStudyMode(true)} className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs font-semibold text-gray-800"><PanelsTopLeft size={16} aria-hidden />Study Mode</button>}
      </div>
      {studyMode && <div className={styles.mobileTabs} aria-label="Study panels">{["notes", "stewart"].map(panel => <button key={panel} type="button" aria-pressed={mobilePanel === panel} onClick={() => setMobilePanel(panel)} className={`rounded-lg border px-4 py-2 text-sm font-semibold capitalize ${mobilePanel === panel ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-800"}`}>{panel === "stewart" ? "Stuart" : "Notes"}</button>)}</div>}

      <div
        ref={gridRef}
        // --stewart-w is only set once the student has resized. The limits are plain minmax() tracks, not clamp(): the
        // grid gives Stuart up to --stewart-w but never less than 16rem, and the document (min 24rem) keeps the rest,
        // so a width saved on a wide screen can't squeeze the document on a narrower one. (Safari rejected the
        // clamp(…, calc(100% - …)) form once var() was substituted, which silently dropped the grid to one column.)
        // --notes-width / --chat-width are Study Mode's own split (study-workspace.module.css).
        style={{ "--notes-width": `${notesWidth}fr`, "--chat-width": `${100 - notesWidth}fr`, ...(stewartWidth.width ? { "--stewart-w": `${stewartWidth.width}px` } : {}) } as CSSProperties}
        className={`${styles.layout} ${
          studyMode
            ? fullscreen ? "bg-white px-3 pt-10 pb-3" : ""
            : fullscreen
              ? `grid h-full gap-0 bg-white px-3 pt-10 pb-3 ${stewartInFullscreen ? "grid-cols-[minmax(24rem,1fr)_0.75rem_minmax(16rem,var(--stewart-w,22rem))]" : "grid-cols-1"}`
              : "grid grid-cols-1 gap-3 @4xl:gap-0 @4xl:grid-cols-[minmax(24rem,1fr)_0.75rem_minmax(16rem,var(--stewart-w,18rem))] @6xl:grid-cols-[minmax(24rem,1fr)_0.75rem_minmax(16rem,var(--stewart-w,22rem))]"
        }`}
      >
        <div className={`${styles.notes} flex min-w-0 flex-col ${fullscreen ? "h-full min-h-0" : "h-[calc(100dvh-9rem)] min-h-[24rem] sm:h-[calc(100dvh-10rem)]"}`}>
          <WeekTabs weeks={weeks} active={week.weekNumber} onSelect={setActiveWeek} />
          <div id={WEEK_PANEL_ID} role="tabpanel" aria-labelledby={weekTabId(week.weekNumber)} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b rounded-tr border border-gray-200 bg-white">
            {week.documents.length > 0 && (
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-gray-100 px-3 py-2 sm:px-4">
                <span id="study-document-label" className="shrink-0 text-xs font-semibold text-gray-700">
                  Week {week.weekNumber} documents
                </span>
                <Dropdown
                  labelId="study-document-label"
                  // Controlled by the id of the document actually mounted below, so the two can't drift apart.
                  value={doc?.id ?? null}
                  options={week.documents.map((d) => ({ value: d.id, label: optionLabels.get(d.id) ?? d.title }))}
                  onChange={(id) => setChosenDoc((c) => ({ ...c, [week.weekNumber]: id }))}
                  className="min-w-0 flex-1 sm:max-w-md"
                />
                <span className="shrink-0 text-xs text-gray-600">
                  {week.documents.length} document{week.documents.length === 1 ? "" : "s"}
                </span>
                <button
                  type="button"
                  onClick={refreshDocuments}
                  disabled={refreshing}
                  aria-label="Check for new or removed documents"
                  title="Check for new or removed documents"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  {refreshing ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <RefreshCw size={14} aria-hidden />}
                </button>
                {chosenIsGone && (
                  <p role="status" className="w-full text-xs text-amber-800">
                    The document you had open is no longer available. Showing {doc ? `"${doc.title}"` : "this week's material"} instead.
                  </p>
                )}
              </div>
            )}
            <div className="min-h-0 flex-1">
              {doc ? (
                // Keyed by id: switching unmounts the previous viewer, so only one document is ever rendered.
                <DocumentViewer
                  key={doc.id}
                  doc={doc}
                  // Study Mode and document-only full screen are separate layouts, so full screen doesn't offer Study Mode.
                  onStudyMode={fullscreen && !studyMode ? undefined : () => setStudyMode(true)}
                  studyMode={studyMode}
                  fullscreen={fullscreen}
                  onToggleFullscreen={toggleFullscreen}
                  stewartVisible={stewartInFullscreen}
                  // Study Mode always shows both panels, so there's nothing to toggle there.
                  onToggleStewart={studyMode ? undefined : () => setStewartInFullscreen((v) => !v)}
                  captureRequest={captureRequest}
                  onCapture={(file) => { if ((pendingFiles[composerKey]?.length ?? 0) + referenceCount >= STEWART_MAX_ATTACHMENTS) throw new Error(`Use at most ${STEWART_MAX_ATTACHMENTS} attachments.`); setPendingFiles((all) => ({ ...all, [composerKey]: [...(all[composerKey] ?? []), file] })); }}
                />
              ) : (
                <StatusCard tone="neutral" title={`No material for Week ${week.weekNumber} yet`} body={chosenIsGone ? "The document you had open is no longer available, and this week has no other material." : "Select a week with material, or use Add files in Stuart to attach your own study notes."}>
                  <button
                    type="button"
                    onClick={refreshDocuments}
                    disabled={refreshing}
                    className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-900 hover:border-blue-400 disabled:opacity-60"
                  >
                    {refreshing ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <RefreshCw size={14} aria-hidden />} Check again
                  </button>
                  {nextWithMaterial && nextWithMaterial.weekNumber !== week.weekNumber && (
                    <button
                      type="button"
                      onClick={() => setActiveWeek(nextWithMaterial.weekNumber)}
                      className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-900 hover:border-blue-400"
                    >
                      <FileText size={14} aria-hidden /> Go to Week {nextWithMaterial.weekNumber}
                    </button>
                  )}
                </StatusCard>
              )}
            </div>
          </div>
        </div>

        {studyMode ? (
          <div role="separator" aria-label="Resize notes and Stuart panels" aria-orientation="vertical" aria-valuemin={30} aria-valuemax={70} aria-valuenow={Math.round(notesWidth)} tabIndex={studyMode ? 0 : -1} className={styles.divider}
            onKeyDown={e => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { e.preventDefault(); setNotesWidth(n => e.key === "Home" ? 30 : e.key === "End" ? 70 : Math.max(30, Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2)))); } }}
            onPointerDown={e => { if (e.button !== 0) return; dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={e => { if (!dragging.current) return; const box = gridRef.current?.getBoundingClientRect(); if (!box) return; const min = Math.max(30, 320 / box.width * 100); setNotesWidth(Math.max(min, Math.min(100 - min, (e.clientX - box.left) / box.width * 100))); }}
            onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }} onLostPointerCapture={() => { dragging.current = false; }} />
        ) : (
          showStewart && <PanelResizer gridRef={gridRef} onLive={stewartWidth.setLive} onCommit={stewartWidth.commit} />
        )}
        <StuwartPanel
          onReferenceCountChange={setReferenceCount}
          onComposerKeyChange={(thread, key) => setComposerKeys((all) => ({ ...all, [thread]: key }))}
          onConversationContextChange={(weekNumber, documentId) => {
            const target = weeks.find((item) => item.weekNumber === weekNumber) ?? weeks[0];
            const selected = target.documents.find((item) => item.id === documentId) ?? target.documents[0] ?? null;
            setActiveWeek(target.weekNumber); if (documentId) setChosenDoc((all) => ({ ...all, [target.weekNumber]: documentId }));
            return `w${target.weekNumber}-${selected?.id ?? "none"}`;
          }}
          files={pendingFiles[composerKey] ?? []}
          onFilesChange={(files) => setPendingFiles((all) => ({ ...all, [composerKey]: typeof files === "function" ? files(all[composerKey] ?? []) : files }))}
          onRetake={() => setCaptureRequest((n) => n + 1)}
          // Hidden (not unmounted) in document-only full screen, so the conversation survives the toggle.
          className={`${styles.chat} ${!showStewart ? "hidden!" : fullscreen ? "h-full" : "h-[34rem] @4xl:h-[calc(100dvh-10rem)] @4xl:min-h-[24rem]"}`}
          context={{ courseId: course.id, courseCode: course.code, weekNumber: week.weekNumber, documentId: doc?.id ?? null, documentTitle: doc?.title ?? null }}
          threadKey={`w${week.weekNumber}-${doc?.id ?? "none"}`}
          studyingLabel={`Week ${week.weekNumber} · ${doc?.title ?? "no material yet"}`}
        />
      </div>
    </div>
  );
}
