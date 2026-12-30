"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import TopBarPopover from "@/features/institution-admin/components/TopBarPopover";
import { useNotificationInbox } from "@/features/notifications/useNotificationInbox";
import { DAPU_REQUESTS_HREF } from "@/lib/notifications/dapu";

const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default function DapuNotificationBell({ identity }: { identity: string }) {
  const inbox = useNotificationInbox(identity, "/api/e-learning/notifications");
  const router = useRouter();
  return <TopBarPopover label={`Notifications${inbox.unreadCount ? `, ${inbox.unreadCount} unread` : ""}`} buttonClass="dapu-notification-trigger w-10 justify-center" panelClass="sm:w-96" trigger={() => <>
    <Bell size={18} aria-hidden />
    {inbox.unreadCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">{inbox.unreadCount > 99 ? "99+" : inbox.unreadCount}</span>}
  </>}>
    {close => <div className="dapu-notifications bg-surface p-4 text-gray-900">
      <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-sm font-semibold">Applications &amp; Requests</h2>{inbox.unreadCount > 0 && <button type="button" disabled={inbox.saving} className="text-xs text-blue-700 disabled:opacity-50" onClick={() => void inbox.markRead()}>Mark all as read</button>}</div>
      {inbox.loading && <div role="status" aria-label="Loading notifications" className="h-16 animate-pulse rounded-lg bg-gray-100" />}
      {inbox.error && <p role="alert" className="mb-3 text-xs text-red-700">{inbox.error} <button type="button" className="underline" onClick={inbox.retry}>Retry</button></p>}
      {!inbox.loading && !inbox.notifications.length && <p className="text-sm text-gray-500">No application notifications.</p>}
      <ul className="space-y-2">{inbox.notifications.map(n => <li key={n.id}><button type="button" data-unread={!n.read} disabled={inbox.saving} className={`dapu-notification-item w-full rounded-lg p-3 text-left disabled:opacity-50 ${n.read ? "hover:bg-gray-50" : "bg-blue-50 hover:bg-blue-100"}`} onClick={async () => {
        if (!n.read && !await inbox.markRead(n.id)) return;
        // Targets are server-written; restrict this inbox to its existing
        // application route even if a malformed historic link is encountered.
        const target = n.link?.startsWith(`${DAPU_REQUESTS_HREF}?`) ? n.link : DAPU_REQUESTS_HREF;
        router.push(target);
        close();
      }}><span className="block text-sm font-semibold">{n.title}</span><span className="mt-1 block text-xs text-gray-600">{n.message}</span><time dateTime={n.createdAt} className="mt-1 block text-xs text-gray-500">{when.format(new Date(n.createdAt))}</time></button></li>)}</ul>
    </div>}
  </TopBarPopover>;
}
