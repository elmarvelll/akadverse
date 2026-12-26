"use client";
// The university's logo, or its first letter when there is none (or it can't be loaded).
import { useState } from "react";

export default function SchoolLogo({ name, version, className = "size-9 text-sm" }: { name: string; version: string | null; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!version || broken === version) return <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-lg bg-gray-200 font-medium text-gray-800 ${className}`}>{name.charAt(0).toUpperCase()}</span>;
  return (
    // A private file behind a sign-in check, so next/image can't fetch it.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/api/institution-admin/logo?v=${encodeURIComponent(version)}`} alt="" onError={() => setBroken(version)} className={`shrink-0 rounded-lg border border-gray-200 bg-white object-contain p-0.5 ${className}`} />
  );
}
