"use client";
import { useActionState, type ReactNode } from "react";
import { announcementAction } from "./actions";
export default function AnnouncementForm({ children, label = "Save announcement" }: { children: ReactNode; label?: string }) {
  const [state, action, pending] = useActionState(announcementAction, {});
  return <form action={action} className="space-y-4">{children}<button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : label}</button>{state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}{state.message && <p role="status" className="text-sm text-green-700">{state.message}</p>}</form>;
}
