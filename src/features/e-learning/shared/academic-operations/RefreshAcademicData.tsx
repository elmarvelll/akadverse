"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
/** Reconcile on focus and every minute, not every clock tick. */
export default function RefreshAcademicData() {
  const router = useRouter();
  const [, start] = useTransition();
  useEffect(() => {
    const refresh = () => { if (!document.hidden) start(() => router.refresh()); };
    const id = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(id); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [router]);
  return null;
}
