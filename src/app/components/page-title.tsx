// src/app/components/page-title.tsx
//
// Sets the browser-tab title on every page from its URL (see lib/page-title.ts). Rendered once in the root layout, and used
// instead of `metadata.title` because many pages are client components, which can't export metadata. Don't also set
// `metadata.title` on a page: that would put two <title> tags in the document.

"use client";

import { useParams, usePathname } from "next/navigation";
import { getPageTitle } from "@/lib/page-title";

export function PageTitle() {
  const pathname = usePathname();
  const params = useParams();
  return <title>{getPageTitle(pathname, params)}</title>;
}
