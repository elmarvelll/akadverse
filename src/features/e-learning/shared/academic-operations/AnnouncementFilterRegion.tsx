"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ComponentProps, type ReactNode } from "react";
import AcademicResultsLoading from "./AcademicResultsLoading";

const NavigationContext = createContext<{ pending: boolean; navigate: (href: string) => void } | null>(null);
export default function AnnouncementFilterRegion({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <NavigationContext.Provider value={{ pending, navigate: href => startTransition(() => router.push(href, { scroll: false })) }}>{children}</NavigationContext.Provider>;
}
export function AnnouncementFilterLink({ href, children, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const navigation = useContext(NavigationContext);
  return <Link {...props} href={href} prefetch={false} aria-disabled={navigation?.pending || undefined} onNavigate={event => {
    if (!navigation) return;
    event.preventDefault();
    if (!navigation.pending) navigation.navigate(href);
  }}>{children}</Link>;
}
export function AnnouncementResults({ children }: { children: ReactNode }) {
  const pending = useContext(NavigationContext)?.pending ?? false;
  return <section aria-label="Announcement results" aria-busy={pending}>
    {pending && <AcademicResultsLoading kind="announcements"/>}
    <div hidden={pending} className="space-y-6">{children}</div>
  </section>;
}
