// src/app/components/sidebar-back-link.tsx
//
// The "← Back to Home" link at the top of a portal's sidebar, shared by E-Learning and Productivity so they always match.
// The grey is written out (not text-gray-500) because E-Learning's stylesheets redefine that class in two places.

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SidebarBackLink({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`group mb-3 flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap text-[#374151] transition hover:bg-[#e2e8f099] hover:text-[#185cff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${className}`}
    >
      <ArrowLeft size={16} aria-hidden className="shrink-0 transition-transform group-hover:-translate-x-0.5" />
      <span>{label}</span>
    </Link>
  );
}
