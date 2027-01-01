import Link from "next/link";
import { ArrowUpRight, Inbox } from "lucide-react";
import { DASHBOARD_HREF } from "../components/nav-config";
const DAPU_HOME = DASHBOARD_HREF.dapu;

export const panel = "rounded-2xl border border-gray-200 bg-white p-5 sm:p-6";
export const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-blue-600";
export const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";
export function PageHeading({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-600">Academic workspace</p><h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">{description}</p></div>{children}</header>;
}
export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="rounded-xl border border-dashed border-gray-200 px-6 py-10 text-center"><Inbox className="mx-auto mb-3 text-gray-300" size={28} aria-hidden /><h3 className="text-sm font-semibold text-gray-900">{title}</h3><p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">{description}</p></div>;
}
export function PreviewNotice({ children }: { children?: React.ReactNode }) {
  return <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950"><span className="mr-2 rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold">Frontend preview</span>{children ?? "Explore the proposed interface. These controls do not save changes or send notifications."}</div>;
}
export function FeatureLink({ href, title, description }: { href: string; title: string; description: string }) {
  return <Link href={`${DAPU_HOME}/${href}`} className="group flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-300 hover:bg-blue-50/40"><div><p className="text-sm font-semibold text-gray-900">{title}</p><p className="mt-1 text-xs leading-5 text-gray-500">{description}</p></div><ArrowUpRight size={17} className="shrink-0 text-gray-400 group-hover:text-blue-600" aria-hidden /></Link>;
}
