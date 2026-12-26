"use client";
// Opens the FAQs page, beside the notifications.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { PAGE_HREF, PAGE_LABEL } from "./pages";

export default function HelpButton() {
  const active = usePathname() === PAGE_HREF.faqs;
  return (
    <Link href={PAGE_HREF.faqs} aria-label={PAGE_LABEL.faqs} title={PAGE_LABEL.faqs} aria-current={active ? "page" : undefined}
      className={`flex size-9 items-center justify-center rounded-xl transition active:scale-[0.94] motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:size-10 ${active ? "bg-gray-200 text-gray-900" : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"}`}>
      <CircleHelp size={18} strokeWidth={1.75} aria-hidden />
    </Link>
  );
}
