"use client";

// The marketplace keeps its existing context API and presentation, sharing the
// same connection/read-state implementation as the academic notification bell.
import { createContext, useContext, type ReactNode } from "react";
import { useNotificationInbox } from "@/features/notifications/useNotificationInbox";
import type { NotificationDto } from "@/services/marketplace/notifications/notification.service";

export interface AppNotification extends Omit<NotificationDto, "scope"> {
  scope: "MARKETPLACE" | "ADMIN";
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  retry: () => void;
  markAsRead: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const inbox = useNotificationInbox("marketplace", "/api/marketplace/notifications", true);
  const notifications = inbox.notifications.filter((n): n is AppNotification => n.scope === "MARKETPLACE");
  return <NotificationContext.Provider value={{ notifications, unreadCount: inbox.unreadCount, loading: inbox.loading, error: inbox.error, retry: inbox.retry, markAsRead: id => { void inbox.markRead(id); } }}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within a NotificationProvider.");
  return ctx;
}
