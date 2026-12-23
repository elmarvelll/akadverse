// src/features/admin/components/AdminNotificationBell.tsx
//
// The admin area's notification bell — mounted once in AdminShell's top bar, left of "Sign out"
// (so it exists exactly once regardless of which admin domain page is
// active). Opens on click (works on touch screens); an outside click or Escape closes it. Scoped to ADMIN notifications (new business registrations,
// verification requests, deliverer applications, etc — see
// src/services/marketplace/notifications/notification.service.ts's
// NotificationScope). Self-contained (fetch + one shared SSE connection +
// dropdown all in one component) since — unlike the marketplace bell —
// there's only ever one place in the app this needs to render, so a
// separate provider/consumer split isn't needed here.

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import api from "@/lib/http/axios";

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

const dateFormatter = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" });
const MAX_KEPT = 30;

export default function AdminNotificationBell() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  // Close on a click outside the bell/dropdown, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();
  const esRef = useRef<EventSource | null>(null);
  // Idempotency key set — see NotificationProvider.tsx's identical guard
  // (this bell is a separate, self-contained mount of the same pattern)
  // and src/services/marketplace/notifications/notification-stream.ts's own
  // dedup comment for why the same notification id can otherwise arrive
  // twice (broadcaster + poll racing, or hydrate + SSE overlapping).
  const seenIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    api
      .get<{ notifications: AdminNotification[]; unreadCount: number }>("/marketplace/admin/notifications")
      .then((res) => {
        if (cancelled) return;
        for (const n of res.data.notifications) seenIdsRef.current.add(n.id);
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {
        // Not signed in as admin yet, or a transient failure — the SSE
        // connection below still gets a chance to work.
      });

    if (!esRef.current) {
      const es = new EventSource("/api/marketplace/admin/notifications/stream");
      es.addEventListener("notification", (event) => {
        const notification = JSON.parse((event as MessageEvent).data) as AdminNotification & { scope: string };
        if (notification.scope !== "ADMIN") return;
        if (seenIdsRef.current.has(notification.id)) return;
        seenIdsRef.current.add(notification.id);
        setNotifications((current) => [notification, ...current].slice(0, MAX_KEPT));
        setUnreadCount((current) => current + 1);
      });
      esRef.current = es;
    }

    return () => {
      cancelled = true;
      esRef.current?.close();
      esRef.current = null;
    };
  }, []);

  const handleClick = (notification: AdminNotification) => {
    if (!notification.read) {
      setNotifications((current) => current.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
      setUnreadCount((current) => Math.max(0, current - 1));
      void api.post(`/marketplace/admin/notifications/${notification.id}/read`).catch(() => {});
    }
    if (notification.link) router.push(notification.link);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        title="Notifications"
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          open ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        }`}
      >
        <Bell size={18} aria-hidden />
        {unreadCount > 0 && (
          <span aria-hidden className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-semibold leading-none ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] max-h-96 overflow-y-auto bg-white border border-gray-200 rounded-2xl shadow-xl p-4 z-40"
          >
            <p className="font-semibold text-gray-900 text-sm mb-2">Notifications</p>
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-500">Nothing needs your attention right now.</p>
            ) : (
              <ul className="space-y-1 -mx-2">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => handleClick(notification)}
                      className={`w-full text-left px-2 py-2 rounded-xl transition ${
                        notification.read ? "hover:bg-gray-50" : "bg-blue-50 hover:bg-blue-100"
                      }`}
                    >
                      <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{notification.message}</p>
                      <p className="text-[11px] text-gray-400 mt-1">{dateFormatter.format(new Date(notification.createdAt))}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
