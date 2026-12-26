"use client";
// The institution admin's landing page: who has joined, what is left to set up, and opening sign-up.
import Link from "next/link";
import { AtSign, Building2, CalendarDays, Check, CircleCheck, Clock, SquarePen } from "lucide-react";
import { GraduationCapIcon } from "@/components/graduation-cap-icon";
import { type IconType, OrganizationIcon } from "./icons";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import SignupStage from "./SignupStage";
import Freshness from "./Freshness";
import { Card, IconTile, LockedNote, Page, Row, focusRing, primaryButton, roundButton, secondaryButton } from "./ui";
import { PAGE_HREF, STAFF_CHANGED_EVENT } from "./pages";

type Item = AdminOverview["checklist"]["items"][number];

const steps: Record<Item["key"], { label: string; about: string; action: string; href: string; icon: IconType }> = {
  domains: { label: "Email domains", about: "The part after @ in the school emails your students, lecturers and DAPU sign up with", action: "Add domains", href: PAGE_HREF.domains, icon: AtSign },
  colleges: { label: "Colleges", about: "The colleges that make up your university", action: "Add colleges", href: PAGE_HREF.structure, icon: Building2 },
  departments: { label: "Departments", about: "The departments in each college. Every college needs at least one", action: "Add departments", href: PAGE_HREF.structure, icon: OrganizationIcon },
  programmes: { label: "Programmes", about: "What students enrol in. Every department needs at least one", action: "Add programmes", href: PAGE_HREF.structure, icon: GraduationCapIcon },
  semesters: { label: "Semesters", about: "What your university calls its semesters", action: "Add names", href: PAGE_HREF.semesters, icon: CalendarDays },
};

/** One setup step. `next` marks the first one still to do, which gets the blue button. */
function SetupStep({ item, next }: { item: Item; next: boolean }) {
  const { label, about, action, href, icon } = steps[item.key];
  return (
    <Row tile={<IconTile icon={icon} />} title={label} note={item.detail} about={about}>
      {item.done ? (
        <>
          <span role="img" aria-label="Done" className="flex size-9 items-center justify-center rounded-full bg-green-600 text-white"><Check size={18} aria-hidden /></span>
          <Link href={href} aria-label={`Edit ${label.toLowerCase()}`} title="Edit" className={roundButton}><SquarePen size={17} aria-hidden /></Link>
        </>
      ) : <Link href={href} className={next ? primaryButton : secondaryButton}>{action}</Link>}
    </Row>
  );
}

const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? "" : "s"}`;

/** A number with a short note under it, for example how many departments the lecturers are spread over. The whole card opens `href`. */
function StatCard({ label, value, icon: Icon, note, href }: { label: string; value: number; icon: IconType; note: string; href: string }) {
  return (
    <div className="relative rounded-2xl border border-gray-200/80 bg-surface p-4 shadow-xs transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none sm:p-5">
      {/* The link's ::after covers the card, so the list keeps its terms and values and a click anywhere works. */}
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500"><Link href={href} className="outline-none after:absolute after:inset-0 after:cursor-pointer after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-blue-600">{label}</Link></dt>
      <dd className="mt-3 text-[26px] font-bold leading-none tabular-nums text-gray-900">{value}</dd>
      <dd className="mt-6 flex items-center gap-2 text-[13px] font-medium text-gray-500"><Icon size={16} aria-hidden className="shrink-0" />{note}</dd>
    </div>
  );
}

/** A striped track that fills with the same green as a finished step's tick; the percentage rides at the end of the fill in a lighter tile. Grey until something is done. */
function SetupProgress({ percent }: { percent: number }) {
  return (
    <div role="progressbar" aria-label="Setup" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={`${percent}% complete`}
      className="h-9 w-full overflow-hidden rounded-lg bg-[repeating-linear-gradient(120deg,var(--color-gray-100)_0_10px,var(--color-surface)_10px_12px)] sm:w-80">
      {/* Never narrower than the percentage inside it. */}
      <div style={{ width: `${percent}%` }} className={`flex h-full min-w-9 justify-end rounded-lg p-0.5 transition-[width] duration-500 motion-reduce:transition-none ${percent ? "bg-green-600" : "bg-neutral-500"}`}>
        <span className="flex min-w-8 items-center justify-center rounded-md border border-white/40 bg-white/25 px-1 text-xs font-bold tabular-nums text-white">{percent}%</span>
      </div>
    </div>
  );
}

/** Says that E-Learning is closed, and what opens it: opening staff sign-up during setup, or its switch in the Configuration Panel. */
function ElearningClosed({ overview }: { overview: AdminOverview }) {
  const { checklist, institution, elearning } = overview;
  if (elearning.open) return null;
  const steps = checklist.complete ? "Setup is done. " : `Finish all ${checklist.items.length} steps, then `;
  const turnOn = <><Link href={PAGE_HREF.configuration} className={`rounded font-medium underline underline-offset-2 ${focusRing}`}>{checklist.complete ? "Turn" : "turn"} it on in the Configuration Panel</Link>.</>;
  const next = institution.stage === "SETUP" && elearning.enabled
    ? <>{steps}{checklist.complete ? "Open staff sign-up below to let your staff in." : "open staff sign-up."}</>
    : <>{steps}{turnOn}</>;
  return <LockedNote title={checklist.complete ? "E-Learning isn't open yet" : "Staff and students can't use E-Learning until setup is done"}>{next}</LockedNote>;
}

export default function OverviewSection({ overview, updatedAt, onSaved }: { overview: AdminOverview; updatedAt: number; onSaved: () => Promise<void> }) {
  const { checklist, people, institution, structure } = overview;
  const done = checklist.items.filter((item) => item.done).length;
  const progress = checklist.complete ? "Everything is set up." : `${done} of ${checklist.items.length} done.`;
  const nextStep = checklist.items.find((item) => !item.done)?.key;
  const firstName = overview.admins.find((admin) => admin.isYou)?.firstName;
  const percent = Math.round((done / checklist.items.length) * 100);

  // The notifications are read again too, so they agree with the "Staff waiting" card.
  async function refresh() {
    await onSaved();
    window.dispatchEvent(new Event(STAFF_CHANGED_EVENT));
  }

  return (
    <Page title={<>Hi{firstName ? ` ${firstName}` : ""}, welcome to <span className="text-blue-600">Akadverse</span></>}
      description={<>Here&apos;s where {institution.name} stands today · <Freshness at={updatedAt} onRefresh={refresh} /></>}>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Students" value={people.students} icon={GraduationCapIcon} note={count(structure.programmes.length, "programme")} href={`${PAGE_HREF.students}?show=joined`} />
        <StatCard label="Lecturers" value={people.lecturers} icon={OrganizationIcon} note={count(structure.departments.length, "department")} href={`${PAGE_HREF.directory}?role=lecturers`} />
        <StatCard label="DAPU" value={people.dapu} icon={Building2} note={count(structure.colleges.length, "college")} href={`${PAGE_HREF.directory}?role=dapu`} />
        <StatCard label="Staff waiting" value={people.waiting} icon={people.waiting ? Clock : CircleCheck} note={people.waiting ? "Review now" : "All caught up"} href={PAGE_HREF.staff} />
      </dl>

      <Card id="setup" title={checklist.complete ? "Setup complete" : "Complete setup"} description={progress} side={<SetupProgress percent={percent} />}>
        <ElearningClosed overview={overview} />
        <ul>{checklist.items.map((item) => <SetupStep key={item.key} item={item} next={item.key === nextStep} />)}</ul>
      </Card>

      {checklist.complete && institution.stage !== "LIVE" && <SignupStage overview={overview} onSaved={onSaved} />}
    </Page>
  );
}
