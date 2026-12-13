"use client";

import { Loader2 } from "lucide-react";

export function SignupFormLoading({ isDarkMode, message = "Getting your form ready…", academicFields = 0 }: { isDarkMode: boolean; message?: string; academicFields?: number }) {
  const block = `rounded-2xl ${isDarkMode ? "bg-white/[0.07]" : "bg-gray-200/80"}`;
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-4 py-1" data-testid="signup-form-loading">
      <p className={`flex items-center gap-2 text-sm ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
        <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />
        {message}
      </p>
      <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
        <div className="grid grid-cols-2 gap-4"><div className={`h-12 ${block}`} /><div className={`h-12 ${block}`} /></div>
        <div className={`h-12 ${block}`} />
        {academicFields > 0 && <div className="grid grid-cols-2 gap-4">{Array.from({ length: academicFields }, (_, i) => <div key={i} className={`h-12 ${block}`} />)}</div>}
        <div className={`h-12 ${block}`} />
        <div className={`h-11 rounded-full ${isDarkMode ? "bg-blue-500/15" : "bg-blue-100"}`} />
      </div>
    </div>
  );
}

export function SignupLoadError({ isDarkMode, message, onRetry }: { isDarkMode: boolean; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className={`rounded-2xl border p-4 text-sm ${isDarkMode ? "border-red-900/60 bg-red-950/30 text-red-200" : "border-red-200 bg-red-50 text-red-800"}`}>
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="mt-3 rounded-lg px-1 py-1 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-500">Try again</button>
    </div>
  );
}
