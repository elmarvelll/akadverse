// The frame around every step on /onboard: the sidebar listing the steps (on phones and tablets, a menu instead), the
// step's heading, messages, rows and main button, and the dots at the bottom. Styles: "onboarding wizard" in auth.css.

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Check, Equal, Moon, Sun, X } from "lucide-react";
import { useThemePreference } from "@/hooks/use-theme-preference";
import { LeaveDialog } from "@/features/auth/onboard/components/LeaveDialog";
import { DocumentsStepIcon, EmailStepIcon, InstitutionStepIcon, PersonStepIcon } from "@/features/auth/onboard/components/step-icons";
import { AkadverseMark } from "@/features/auth/shared/components/brand";
import { ExpandSidebarIcon, HideSidebarIcon, SpinnerIcon } from "@/features/auth/shared/components/icons";

export const STEPS = [
  { label: "Verify email", subtitle: "We'll send you a 6-digit code.", Icon: EmailStepIcon },
  { label: "Institution details", subtitle: "Let's get your school up and running.", Icon: InstitutionStepIcon },
  { label: "Personal information", subtitle: "Tell us who's setting this up.", Icon: PersonStepIcon },
  { label: "Document uploads", subtitle: "PDF, JPG or PNG, up to 5 MB each.", Icon: DocumentsStepIcon },
] as const;
export const STEP = { email: 0, institution: 1, personal: 2, documents: 3 } as const;

// `alignTop` keeps the label level with the field while a message opens below it.
// One line of the form: the label on the left, its field on the right (stacked on phones), and a dotted rule below.
export function Row({ label, htmlFor, labelId, note, optional = false, alignTop = false, children }: { label: string; optional?: boolean; htmlFor?: string; labelId?: string; note?: string; alignTop?: boolean; children: ReactNode }) {
  const text = <>{label}{!optional && <span aria-hidden="true" className="ml-0.5 text-[var(--akv-danger-ink)]">*</span>}</>;
  return (
    <div className={`akv-row ${alignTop ? "sm:!items-start" : ""}`}>
      <div className={`min-w-0 ${alignTop ? "sm:pt-[11px] lg:pt-[8px]" : ""}`}>
        {htmlFor ? <label htmlFor={htmlFor} className="akv-row-label">{text}</label> : <span id={labelId} className="akv-row-label">{text}</span>}
        {note && <p className="mt-1 text-[12.5px] text-[var(--akv-ink-3)]">{note}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

// Whether the sidebar is collapsed. Held by the page, so it stays the same from the email step into the form.
export interface Sidebar { collapsed: boolean; setCollapsed: (value: boolean) => void }

interface WizardFrameProps {
  step: number;
  sidebar: Sidebar;
  // Which other steps can be opened from the list, and which show a tick.
  canOpen?: (index: number) => boolean;
  isDone?: (index: number) => boolean;
  onOpen?: (index: number) => void;
  onSubmit?: (event: React.FormEvent) => void;
  subtitle?: string;
  alerts?: ReactNode;
  // The main button. Left out while the page is loading.
  submit?: { label: string; busyLabel: string; disabled?: boolean };
  busy?: boolean;
  // The request was sent before and came back to be fixed (LeaveDialog).
  sentBefore?: boolean;
  // Under the main button, e.g. Back.
  below?: ReactNode;
  children?: ReactNode;
}

/** Back to the top of the form: its own scroll area beside the sidebar, the page itself on phones and tablets. */
export function scrollToTop() {
  document.getElementById("onboard-scroll")?.scrollTo(0, 0);
  window.scrollTo(0, 0);
}

export function WizardFrame({ step, sidebar, canOpen = () => false, isDone = () => false, onOpen = () => {}, onSubmit, subtitle, alerts, submit, busy = false, sentBefore, below, children }: WizardFrameProps) {
  const { collapsed, setCollapsed } = sidebar;
  const [menuOpen, setMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { isDarkMode, setIsDarkMode } = useThemePreference();

  // Each step after the first starts at its top, for the eye and for screen readers.
  useEffect(() => {
    if (step === STEP.email) return;
    scrollToTop();
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  // The steps, in the sidebar and in the phone menu. `iconsOnly`: the collapsed sidebar.
  const stepList = (iconsOnly = false) => (
    <ol>
      {STEPS.map(({ label, Icon }, index) => {
        const done = index !== step && isDone(index);
        return (
          <li key={label} className="akv-wizard-step">
            <button type="button" disabled={!canOpen(index) || busy} aria-current={index === step ? "step" : undefined} aria-label={label} title={iconsOnly ? label : undefined} onClick={() => { setMenuOpen(false); onOpen(index); }}>
              <span className="akv-wizard-icon">{done ? <Check size={19} aria-hidden="true" /> : <Icon size={19} />}</span>
              {!iconsOnly && <span>{label}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );

  // The page's title is on the first step only; there the step's own heading comes second.
  const first = step === STEP.email;
  const StepHeading = first ? "h2" : "h1";

  return (
    <div className="akv-wizard flex min-h-screen gap-2 p-2 lg:h-screen">
      <aside className={`akv-wizard-side relative hidden shrink-0 flex-col lg:flex ${collapsed ? "w-[78px]" : "w-[260px] xl:w-[300px]"}`}>
        <div className={`flex min-h-9 items-center justify-between gap-2 ${collapsed ? "flex-col !gap-4" : ""}`}>
          <span className="inline-flex items-center gap-2.5">
            <WizardMark />
            {!collapsed && <span className="akv-wizard-brand text-[18px] font-semibold tracking-tight">AkadVerse</span>}
          </span>
          <button type="button" onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="akv-icon-btn !mr-0">
            {collapsed ? <ExpandSidebarIcon /> : <HideSidebarIcon />}
          </button>
        </div>
        <nav aria-label="Steps" className="mt-10">{stepList(collapsed)}</nav>
        {!collapsed && <DottedMark />}
        <button type="button" disabled={busy} onClick={() => setLeaving(true)} aria-label="Back to sign in" title={collapsed ? "Back to sign in" : undefined} className={`relative mt-auto inline-flex shrink-0 items-center gap-2 text-[14px] ${collapsed ? "akv-icon-btn !mr-0 self-center" : "akv-link self-start"}`}>
          <ArrowLeft size={16} aria-hidden="true" />{!collapsed && "Back to sign in"}
        </button>
      </aside>

      <main className="akv-wizard-main">
        <div id="onboard-scroll" className="akv-wizard-scroll">
        {/* Phones and tablets: the logo and a menu holding the steps and the theme, in place of the sidebar. */}
        <div className="relative mx-auto mb-9 w-full max-w-[684px] lg:hidden" onKeyDown={(event) => { if (event.key === "Escape" && menuOpen) { setMenuOpen(false); menuButton.current?.focus(); } }}>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2.5"><WizardMark /><span className="akv-wizard-brand text-[18px] font-semibold tracking-tight">AkadVerse</span></span>
            <button ref={menuButton} type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="onboard-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} className="akv-icon-btn !-mr-2 !h-11 !w-11">
              {menuOpen ? <X size={24} strokeWidth={1.75} /> : <Equal size={28} strokeWidth={1.75} />}
            </button>
          </div>
          {menuOpen && (
            <div id="onboard-menu" className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-[var(--akv-line)] bg-[var(--akv-surface)] p-4 shadow-xl">
              <nav aria-label="Steps">{stepList()}</nav>
              <button type="button" onClick={() => setIsDarkMode(!isDarkMode)} className="mt-4 flex w-full items-center gap-4 border-t border-[var(--akv-line)] pt-4 text-[16px] font-medium">
                <span className="grid w-[42px] place-items-center text-[var(--akv-ink-3)]">{isDarkMode ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}</span>
                {isDarkMode ? "Light mode" : "Dark mode"}
              </button>
              <button type="button" disabled={busy} onClick={() => { setMenuOpen(false); setLeaving(true); }} className="mt-4 flex w-full items-center gap-4 text-[16px] font-medium">
                <span className="grid w-[42px] place-items-center text-[var(--akv-ink-3)]"><ArrowLeft size={19} aria-hidden="true" /></span>
                Back to sign in
              </button>
            </div>
          )}
        </div>
        <form onSubmit={onSubmit} noValidate className="akv-wizard-form mx-auto flex w-full max-w-[684px] flex-1 flex-col">
          {/* Beside the sidebar, a short step sits in the middle of the panel; a long one fills it from the top. */}
          <div className="flex flex-col lg:my-auto">
            {first && <h1 className="akv-wizard-title mb-8 text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">Onboard your institution</h1>}
            <StepHeading ref={heading} tabIndex={-1} className="akv-wizard-heading text-[19px] font-semibold tracking-tight outline-none">{STEPS[step].label}</StepHeading>
            <p className="akv-wizard-sub mt-1 text-[15px] text-[var(--akv-ink-2)]">{subtitle ?? STEPS[step].subtitle}</p>
            <div className="mt-5 space-y-3 empty:hidden">{alerts}</div>
            {children && <div className="akv-rows mt-6">{children}</div>}
            {submit && (
              <button type="submit" disabled={busy || submit.disabled} aria-busy={busy || undefined} className="akv-btn akv-btn-primary mt-7 shrink-0">
                {busy ? <><SpinnerIcon size={17} /> {submit.busyLabel}</> : submit.label}
              </button>
            )}
            {below}
          </div>
          <div className="mt-auto flex justify-center gap-2 pt-12 lg:mt-0" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map(({ label }, index) => <span key={label} className={`h-2.5 rounded-full border ${index === step ? "w-7 border-[var(--akv-ink-3)]" : "w-2.5 border-[var(--akv-field-line)]"}`} />)}
          </div>
        </form>
        </div>
      </main>
      {leaving && <LeaveDialog sentBefore={sentBefore} onClose={() => setLeaving(false)} />}
    </div>
  );
}

// The logo mark, readable on both themes (CSS picks which one shows).
function WizardMark() {
  return <><span className="akv-only-light"><AkadverseMark size={30} /></span><span className="akv-only-dark"><AkadverseMark size={30} onDark /></span></>;
}

// The mark again, large and drawn in dots, rising from the sidebar's bottom edge. Decorative.
function DottedMark() {
  return (
    <svg className="akv-wizard-art" viewBox="0 0 64 56" aria-hidden="true" focusable="false">
      <defs><pattern id="onboard-dots" width="1.15" height="1.15" patternUnits="userSpaceOnUse"><circle cx="0.5" cy="0.5" r="0.3" fill="currentColor" /></pattern></defs>
      <g fill="url(#onboard-dots)">
        <path d="M3 19.5 32 4l29 15.5-8.6 4.6L32 13.2 11.6 24.1Z" />
        <path d="m15.5 26.2 7.6-4.1L32 27l8.9-4.9 7.6 4.1L32 35.3Z" />
        <path d="M11.5 29.6 32 40.8l20.5-11.2v9.5L32 50.3 11.5 39.1Z" />
      </g>
    </svg>
  );
}
