"use client";
// The institution admin area's building blocks. Every page is a Page (big heading and a line under it) with Cards in it;
// a Card's list is made of Rows. The overview set the look, so change it here and every page follows.
import { isAxiosError } from "axios";
import Link from "next/link";
import { ArrowLeft, CloudOff, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "@/components/toast";
import { SpinnerIcon } from "@/features/auth/shared/components/spinner";
import type { IconType } from "./icons";

export const messageOf = (error: unknown) => (isAxiosError<{ error?: string }>(error) && error.response?.data?.error) || "Something went wrong. Please try again.";
export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const button = `shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 ${focusRing}`;
export const inputClass = "w-full rounded-lg border border-gray-300 bg-surface px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500";
export const primaryButton = `${button} bg-blue-600 text-white hover:bg-blue-700`;
export const secondaryButton = `${button} bg-gray-100 text-gray-900 hover:bg-gray-200`;
export const dangerButton = `${button} bg-red-600 text-white hover:bg-red-700`;
export const roundButton = `flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 hover:text-gray-900 active:scale-95 ${focusRing}`;

/** What a button says while it works: the sign-in page's spinner, then for example "Saving…". */
export function Busy({ children }: { children: string }) {
  return <span className="inline-flex items-center justify-center gap-2.5 align-top"><SpinnerIcon size={17} className="shrink-0" />{children}</span>;
}

/** A page's big heading, `side` at the right of it (under it on phones when marked data-below), the line under it, and its cards. */
export function Page({ title, description, side, children }: { title: ReactNode; description: ReactNode; side?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <header className="mb-8">
        <div className="flex items-center justify-between gap-4 max-sm:has-[[data-below]]:flex-wrap">
          <h2 className="min-w-0 text-2xl font-semibold tracking-tight text-gray-900 sm:text-[34px] sm:leading-tight">{title}</h2>
          {side}
        </div>
        <div className="mt-2 max-w-3xl text-base text-gray-500">{description}</div>
      </header>
      {children}
    </div>
  );
}

/** A card: a title with a line under it, `side` at the right of them, then the content. */
export function Card({ id, title, description, side, children }: { id: string; title: ReactNode; description?: ReactNode; side?: ReactNode; children?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="rounded-2xl border border-gray-200 bg-surface">
      <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-6 ${children ? "border-b border-gray-200" : ""}`}>
        <div className="min-w-0 flex-1 basis-64">
          <h2 id={`${id}-title`} className="text-xl font-semibold text-gray-900">{title}</h2>
          {description && <div className="mt-1 max-w-2xl text-sm text-gray-600">{description}</div>}
        </div>
        {side}
      </div>
      {children && <div className="px-5 sm:px-6">{children}</div>}
    </section>
  );
}

const tile = "flex shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600";
export function IconTile({ icon: Icon }: { icon: IconType }) {
  return <span aria-hidden className={`size-12 ${tile}`}><Icon size={22} strokeWidth={1.75} /></span>;
}
/** A person's initials, where a row is about a person. */
export function Initials({ name }: { name: string }) {
  const words = name.split(/\s+/).filter(Boolean);
  return <span aria-hidden className={`size-10 text-sm font-semibold uppercase ${tile}`}>{[words[0], words.length > 1 ? words.at(-1) : ""].map((word) => word?.charAt(0)).join("")}</span>;
}

/**
 * One line of a card's list: a tile, a title with a small note, a line about it, and buttons or a field at the right.
 * On phones the right side goes below the text; `wide` gives it the whole width there (for
 * fields), and `inline` keeps one small button beside the text.
 */
export function Row({ id, tile: lead, title, note, about, wide = false, inline = false, children }: { id?: string; tile: ReactNode; title: ReactNode; note?: ReactNode; about?: ReactNode; wide?: boolean; inline?: boolean; children?: ReactNode }) {
  return (
    <li id={id} className={`flex items-center gap-x-4 gap-y-3 border-b border-gray-200 py-5 last:border-b-0 sm:flex-nowrap ${inline ? "" : "flex-wrap"}`}>
      {lead}
      {/* On phones the text fills the row beside the tile (at most 48px + 16px gap). */}
      <div className={`min-w-0 sm:flex-1 ${inline ? "flex-1" : "basis-[calc(100%-4rem)]"}`}>
        <h3 className="break-words font-semibold text-gray-900">{title}{note && <> <span className="ml-1 text-sm font-normal text-gray-500">{note}</span></>}</h3>
        {about && <div className="mt-1 max-w-xl break-words text-sm text-gray-600">{about}</div>}
      </div>
      {children && <div className={wide ? "w-full shrink-0 sm:w-80" : inline ? "shrink-0" : "ml-16 flex shrink-0 flex-wrap items-center gap-2.5 sm:ml-0"}>{children}</div>}
    </li>
  );
}

const PILL = { orange: "bg-orange-50 text-orange-700", green: "bg-badge-green text-badge-green-ink", grey: "bg-gray-100 text-gray-700" };
export function Pill({ color, children }: { color: keyof typeof PILL; children: ReactNode }) {
  return <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${PILL[color]}`}>{children}</span>;
}

/** An on/off switch. */
export function Toggle({ label, on, busy, onChange }: { label: string; on: boolean; busy: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy} onClick={() => onChange(!on)}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors disabled:cursor-wait disabled:opacity-60 ${focusRing} ${on ? "bg-green-600" : "bg-gray-300"}`}>
      <span className={`size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

/** An amber box for something that is closed or locked, and what opens it. */
export function LockedNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="note" className="mt-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900">
      <Lock size={18} aria-hidden className="mt-0.5 shrink-0" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <div className="mt-0.5 text-sm">{children}</div>
      </div>
    </div>
  );
}

/** What a card shows when its list is empty. */
export function Empty({ icon: Icon, title, children }: { icon: IconType; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-lg bg-gray-100 text-gray-500"><Icon size={22} strokeWidth={1.75} /></span>
      <p className="mt-4 font-semibold text-gray-900">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-gray-600">{children}</div>}
    </div>
  );
}

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-800">{label}</label>
      <div className="mt-1.5">{children}</div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

/** Above a page's heading, to the page it was opened from. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className={`mb-4 inline-flex items-center gap-2 rounded text-sm font-medium text-gray-600 hover:text-gray-900 ${focusRing}`}><ArrowLeft size={16} aria-hidden />{children}</Link>;
}
/** Why a form or a dialog's action was refused, next to its buttons so it stays while it is being fixed. */
export function Problem({ children }: { children: string }) {
  return children && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{children}</p>;
}

/** Says in a toast that something couldn't be read. Messages are never shown inside a page; LoadFailed takes the empty space. */
export const loadFailed = (what: string, error: unknown) => toast.error(`Couldn't load ${what}`, { id: `load-${what}`, description: messageOf(error) });
/** In place of a list that couldn't load, with a way to try again. */
export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return <Empty icon={CloudOff} title="Nothing to show yet"><button type="button" className={`${secondaryButton} mt-3`} onClick={onRetry}>Try again</button></Empty>;
}

/** Previous and Next under a list. Shows nothing when there is only one page. */
export function Pager({ page, pages, busy, onPage }: { page: number; pages: number; busy: boolean; onPage: (page: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 border-t border-gray-200 py-5">
      <button type="button" className={secondaryButton} disabled={busy || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-sm text-gray-500">Page {page} of {pages}</span>
      <button type="button" className={secondaryButton} disabled={busy || page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}
