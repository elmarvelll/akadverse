"use client";
// The top bar's search. Below `md` it is an icon that opens the field across the whole bar.
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { PAGE_ITEMS, matchItems, searchItems, type PendingStaff } from "./search";
import { loadFailed } from "./ui";
import { useDismiss } from "./useDismiss";

export default function TopBarSearch() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(PAGE_ITEMS);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);

  // Read again each time the search is opened, so new departments and sign-ups are found.
  async function start() {
    if (open) return;
    setOpen(true);
    try {
      const [overview, staff] = await Promise.all([
        api.get<AdminOverview>("/institution-admin"), api.get<{ pending: PendingStaff[] }>("/institution-admin/staff"),
      ]);
      setItems(searchItems(overview.data, staff.data.pending));
      setState("ready");
    } catch (err) { setState("failed"); loadFailed("everything in search", err); }
  }
  function finish() { setOpen(false); setQuery(""); inputRef.current?.blur(); }

  const results = matchItems(items, query);
  return (
    <div ref={rootRef} className="md:relative md:w-44 xl:w-64">
      <button type="button" aria-label="Open search" onClick={() => { void start(); requestAnimationFrame(() => inputRef.current?.focus()); }}
        className="flex size-9 sm:size-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 md:hidden">
        <Search size={18} aria-hidden />
      </button>
      <div className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-0 z-10 h-[72px] items-center gap-2 bg-surface px-4 md:static md:z-auto md:flex md:h-auto md:p-0`}>
        <form role="search" className="relative flex-1" onSubmit={(event) => { event.preventDefault(); if (results[0]) { router.push(results[0].href); finish(); } }}>
          <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input ref={inputRef} type="search" aria-label="Search your university" placeholder="Search" autoComplete="off" value={query}
            onFocus={() => void start()} onChange={(event) => { setQuery(event.target.value); void start(); }}
            className="h-10 w-full rounded-lg border border-transparent bg-gray-100 pl-9 pr-3 text-[13px] text-gray-900 placeholder:text-gray-500 focus:border-blue-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </form>
        <button type="button" aria-label="Close search" onClick={finish} className="flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 md:hidden">
          <X size={18} aria-hidden />
        </button>
      </div>
      {open && query.trim() && (
        <div className="absolute inset-x-4 top-full z-40 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-gray-200 bg-surface p-2 shadow-xl md:inset-x-0">
          {results.length > 0 && (
            <ul aria-label="Search results">
              {results.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} onClick={finish} className="block rounded-xl px-3 py-2 hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-2 focus-visible:outline-blue-600">
                    <span className="block text-sm font-medium text-gray-900">{item.label}</span>
                    <span className="block truncate text-xs text-gray-500">{item.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {state === "failed" ? <p className="px-3 py-2 text-sm text-gray-500">Showing pages only.</p>
            : results.length === 0 && <p role="status" className="px-3 py-2 text-sm text-gray-500">{state === "loading" ? "Searching…" : `Nothing found for “${query.trim()}”.`}</p>}
        </div>
      )}
    </div>
  );
}
