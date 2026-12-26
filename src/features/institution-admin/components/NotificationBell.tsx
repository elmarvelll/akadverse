"use client";
// The institution admin's notifications: staff waiting for approval and every change made at the school. Each stays
// here until this admin clears it, one at a time or all together.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, X } from "lucide-react";
import { motion } from "framer-motion";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { NotificationList } from "@/services/institutions/school-admin/notifications.service";
import { PAGE_HREF, STAFF_CHANGED_EVENT } from "./pages";
import { loadFailed, messageOf } from "./ui";
import TopBarPopover from "./TopBarPopover";

const URL = "/institution-admin/notifications";
const focus = "rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

/** The time for today, the date and time before that. */
function when(value: string) {
  const at = new Date(value);
  const today = at.toDateString() === new Date().toDateString();
  return `${today ? "Today, " : ""}${new Intl.DateTimeFormat("en-GB", today ? { timeStyle: "short" } : { dateStyle: "medium", timeStyle: "short" }).format(at)}`;
}

export default function NotificationBell() {
  const pathname = usePathname();
  const [list, setList] = useState<NotificationList | null>(null);
  const [failed, setFailed] = useState(false);
  const [clearing, setClearing] = useState(false);
  // Only the newest request's answer is used, so a slow one can't bring back what was just cleared.
  const latest = useRef(0);
  // Only an admin who opened the bell is told when it fails, not everyone on every page change.
  const load = useCallback((asked = false) => {
    const request = ++latest.current;
    api.get<NotificationList>(URL)
      .then(({ data }) => { if (request === latest.current) { setList(data); setFailed(false); } })
      .catch((err) => { if (request !== latest.current) return; setFailed(true); if (asked) loadFailed("notifications", err); });
  }, []);
  // Checked on every page change, and straight after a decision on the approvals page.
  useEffect(() => {
    const reload = () => load();
    reload();
    window.addEventListener(STAFF_CHANGED_EVENT, reload);
    return () => window.removeEventListener(STAFF_CHANGED_EVENT, reload);
  }, [load, pathname]);

  async function clear(params: { id: string } | { before: string }) {
    const request = ++latest.current;
    setClearing(true);
    try {
      const { data } = await api.delete<NotificationList>(URL, { params });
      if (request === latest.current) { setList(data); setFailed(false); }
    } catch (err) {
      toast.error("Not cleared", { id: "notifications", description: messageOf(err) });
    } finally {
      setClearing(false);
    }
  }

  const items = list?.items ?? [];
  const count = list?.count ?? 0;
  const newest = items.reduce((latestAt, { at }) => (at > latestAt ? at : latestAt), "");
  return (
    <TopBarPopover label={count ? `Notifications, ${count} new` : "Notifications"} buttonClass="w-9 justify-center sm:w-10" panelClass="sm:w-96" onOpen={() => load(true)} trigger={(open) => (
      <>
        <motion.span aria-hidden initial={false} animate={{ rotate: open ? [0, -16, 12, -7, 3, 0] : 0 }} transition={{ duration: 0.5 }} className="origin-top"><Bell size={18} strokeWidth={1.75} /></motion.span>
        {count > 0 && <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface">{count > 9 ? "9+" : count}</span>}
      </>
    )}>
      {(close) => (
        <>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-surface px-4 pb-2 pt-4">
            <p className="text-sm font-semibold text-gray-900">Notifications</p>
            {items.length > 0 && <button type="button" disabled={clearing} onClick={() => clear({ before: newest })} className={`text-sm font-medium text-blue-600 hover:text-blue-700 disabled:text-gray-400 ${focus}`}>Clear all</button>}
          </div>
          <div className="px-4 pb-4">
            {failed ? <p className="text-sm text-gray-500">Not loaded. Close this and open it again.</p>
              : list === null ? <p role="status" className="text-sm text-gray-500">Loading…</p>
              : items.length === 0 ? <p className="text-sm text-gray-500">No notifications.</p> : (
                <ul className="-mx-2 space-y-1">
                  {items.map(({ id, kind, title, detail, who, at }) => (
                    <li key={id} className="flex items-start rounded-lg transition-colors hover:bg-gray-50">
                      <Link href={kind === "staff" ? PAGE_HREF.staff : PAGE_HREF.auditLog} onClick={close} className={`min-w-0 flex-1 px-2 py-2 ${focus}`}>
                        <span className="block break-words text-sm font-medium text-gray-900">{title}</span>
                        {detail && <span className="block break-words text-[13px] text-gray-600">{detail}</span>}
                        <span className="mt-0.5 block text-xs text-gray-500">{who} · {when(at)}</span>
                      </Link>
                      <button type="button" aria-label={`Clear: ${title}`} title="Clear" disabled={clearing} onClick={() => clear({ id })} className={`m-1 shrink-0 p-1.5 text-gray-400 transition-colors hover:text-gray-900 ${focus}`}><X size={16} strokeWidth={1.75} aria-hidden /></button>
                    </li>
                  ))}
                </ul>
              )}
            {!failed && list?.more && <Link href={PAGE_HREF.auditLog} onClick={close} className={`mt-3 inline-block text-sm font-medium text-blue-600 hover:text-blue-700 ${focus}`}>Older changes are in the audit log</Link>}
          </div>
        </>
      )}
    </TopBarPopover>
  );
}
