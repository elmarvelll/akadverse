"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NotificationSnapshot } from "@/services/marketplace/notifications/snapshot-stream";

const empty: NotificationSnapshot = { notifications: [], unreadCount: 0 };

/** One feed in the persistent dashboard header, never one per page. Snapshot
 * replacement makes replay and read events idempotent, including unread counts. */
export function useNotificationInbox(identity: string, base: string, individualReadEndpoint = false) {
  const [snapshot, setSnapshot] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const control = useRef<{ refresh: () => void; announce: () => void } | null>(null);
  const mutation = useRef(false);
  const active = useRef(true);
  const latestSnapshotAt = useRef("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    active.current = true;
    let ended = false;
    let stream: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(`notifications:${identity}`);
    const close = () => { stream?.close(); stream = null; clearTimeout(retry); };
    const stop = () => { ended = true; active.current = false; close(); setSnapshot(empty); setLoading(false); };
    const connect = () => {
      close();
      if (ended || document.hidden || !navigator.onLine) return;
      const current = new EventSource(`${base}/stream`);
      stream = current;
      current.addEventListener("snapshot", event => {
        if (ended || stream !== current) return;
        try {
          const value = JSON.parse((event as MessageEvent).data) as NotificationSnapshot;
          if (!Array.isArray(value.notifications) || !Number.isInteger(value.unreadCount)) throw Error();
          // A database snapshot started before a successful read mutation must
          // not restore its older unread state when it arrives afterwards.
          if (value.asOf && value.asOf < latestSnapshotAt.current) return;
          if (value.asOf) latestSnapshotAt.current = value.asOf;
          setSnapshot(value);
          setLoading(false);
          setError(null);
          attempt = 0;
        } catch { setError("Notifications could not be read."); }
      });
      current.addEventListener("unauthorized", stop);
      current.addEventListener("sync-error", () => { setLoading(false); setError("Notifications are temporarily unavailable. Retrying…"); });
      current.onerror = () => {
        if (ended || stream !== current) return;
        close();
        setLoading(false);
        setError("Reconnecting notifications…");
        // A failed HTTP handshake cannot deliver an SSE unauthorized event.
        // Check the authorized REST endpoint before retrying an expired login.
        void fetch(base, { cache: "no-store" }).then(response => {
          if (ended) return;
          if (response.status === 401 || response.status === 403) { stop(); return; }
          retry = setTimeout(connect, Math.min(30000, 1000 * 2 ** Math.min(attempt++, 5)) + Math.random() * 500);
        }).catch(() => { if (!ended) retry = setTimeout(connect, 30000); });
      };
    };
    const visibility = () => { if (document.hidden) close(); else connect(); };
    const logout = () => { channel?.postMessage("logout"); stop(); };
    const sessionChanged = (event: StorageEvent) => {
      if (event.key !== "nextauth.message") return;
      try {
        const message = JSON.parse(event.newValue ?? "{}");
        if (message.event !== "session") return;
        if (message.data?.trigger === "signout") stop();
        else { setSnapshot(empty); connect(); }
      } catch { /* Ignore malformed messages from browser storage. */ }
    };
    if (channel) channel.onmessage = event => { if (event.data === "logout") stop(); else if (event.data === "read") connect(); };
    control.current = { refresh: connect, announce: () => channel?.postMessage("read") };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("online", connect);
    window.addEventListener("offline", close);
    window.addEventListener("notification-session-end", logout);
    window.addEventListener("storage", sessionChanged);
    connect();
    return () => {
      ended = true;
      active.current = false;
      close();
      control.current = null;
      channel?.close();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("online", connect);
      window.removeEventListener("offline", close);
      window.removeEventListener("notification-session-end", logout);
      window.removeEventListener("storage", sessionChanged);
    };
  }, [base, identity]);

  const markRead = useCallback(async (id?: string) => {
    if (mutation.current || !active.current || (individualReadEndpoint && !id)) return false;
    mutation.current = true;
    setSaving(true);
    try {
      const response = await fetch(individualReadEndpoint ? `${base}/${encodeURIComponent(id!)}/read` : base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { id } : { all: true }) });
      if (!response.ok) throw Error();
      // Keep existing marketplace read endpoints backwards compatible; they
      // return an acknowledgement, while the academic endpoint returns state.
      const state = individualReadEndpoint ? await fetch(base, { cache: "no-store" }) : response;
      if (!state.ok) throw Error();
      const value = await state.json() as NotificationSnapshot;
      if (!active.current) return false;
      control.current?.announce();
      if (value.asOf && value.asOf < latestSnapshotAt.current) return true;
      if (value.asOf) latestSnapshotAt.current = value.asOf;
      setSnapshot(value);
      setError(null);
      return true;
    } catch { setError("Could not mark notifications as read. Please retry."); return false; }
    finally { mutation.current = false; setSaving(false); }
  }, [base, individualReadEndpoint]);

  return { ...snapshot, loading, error, saving, markRead, retry: () => control.current?.refresh() };
}
