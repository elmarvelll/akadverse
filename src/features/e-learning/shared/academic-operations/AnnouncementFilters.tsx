import { AnnouncementFilterLink as Link } from "./AnnouncementFilterRegion";
import { Check, Filter, Mail, RotateCcw, Users } from "lucide-react";
import { panel } from "./PageParts";

type Props = { path: string; own: boolean; canViewOwn: boolean; source?: string; unread?: string };
const authors = [{ value: "", label: "All staff" }, { value: "staff", label: "Staff (DAPU)" }, { value: "lecturer", label: "Lecturer" }, { value: "hod", label: "HOD" }];
export default function AnnouncementFilters({ path, own, canViewOwn, source, unread }: Props) {
  const author = source === "institution" ? "staff" : source === "courses" ? "lecturer" : authors.some(option => option.value === source) ? source ?? "" : "";
  const unreadOnly = unread === "1";
  const href = (next: { author?: string; unread?: boolean; own?: boolean } = {}) => {
    const params = new URLSearchParams();
    if (next.own ?? own) params.set("tab", "mine");
    const selectedAuthor = next.author ?? author;
    if (selectedAuthor) params.set("source", selectedAuthor);
    if (next.unread ?? unreadOnly) params.set("unread", "1");
    return `${path}${params.size ? `?${params}` : ""}`;
  };
  const pill = (active: boolean) => `inline-flex min-h-10 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"}`;
  return <section className={`${panel} space-y-5`} aria-label="Announcement filters">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900"><Filter size={16} className="text-blue-600" aria-hidden/>Filter announcements</h2>
      {(author || unreadOnly) && <Link href={href({ author: "", unread: false })} className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-gray-500 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"><RotateCcw size={13} aria-hidden/>Clear filters</Link>}
    </div>
    {canViewOwn && <nav aria-label="Announcement views" className="flex w-full gap-1 rounded-xl bg-gray-100 p-1 sm:w-fit">{[{ value: false, label: "Received announcements" }, { value: true, label: "My announcements" }].map(view => <Link key={view.label} href={href({ own: view.value })} aria-current={own === view.value ? "page" : undefined} className={`flex min-h-10 flex-1 items-center justify-center rounded-lg px-4 py-2 text-center text-sm font-medium transition sm:flex-none ${own === view.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}>{view.label}</Link>)}</nav>}
    <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-8">
      <div className="space-y-2.5"><p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500"><Users size={14} aria-hidden/>Sent by</p><nav aria-label="Filter by announcement author" className="flex flex-wrap gap-2">{authors.map(option => <Link key={option.value} href={href({ author: option.value })} aria-current={author === option.value ? "page" : undefined} className={pill(author === option.value)}>{author === option.value && <Check size={14} aria-hidden/>}{option.label}</Link>)}</nav></div>
      <div className="space-y-2.5 lg:border-l lg:border-gray-200 lg:pl-8"><p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500"><Mail size={14} aria-hidden/>Read status</p><nav aria-label="Filter by read status" className="inline-flex gap-1 rounded-full bg-gray-100 p-1">{[{ value: false, label: "All" }, { value: true, label: "Unread" }].map(option => <Link key={option.label} href={href({ unread: option.value })} aria-current={unreadOnly === option.value ? "page" : undefined} className={`inline-flex min-h-9 items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition ${unreadOnly === option.value ? "bg-white text-blue-700 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}>{option.value && <span className="size-1.5 rounded-full bg-blue-600" aria-hidden/>}{option.label}</Link>)}</nav></div>
    </div>
  </section>;
}
