import Link from "next/link";
import { CalendarDays, ArrowUpRight, BookOpen, GraduationCap, ClipboardCheck, Clock3 } from "lucide-react";
import { requireElearningRole, requireStudentProfile } from "@/services/e-learning/shared/auth";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { findRegistration } from "@/services/e-learning/course-registration/student-registration.service";
import { getStudentEligibleCourses } from "@/services/e-learning/courses/eligible-courses.service";
import { getRegisteredCourses } from "@/services/e-learning/courses/registered-courses.service";
import { viewerTimelines } from "@/services/e-learning/academic-operations/viewer-timelines";
import { listAcademicAnnouncements } from "@/services/e-learning/academic-operations/announcements";
import { publishedTimetable } from "@/services/e-learning/academic-operations/published-timetable";
import { fullName, resolveIdentities } from "@/services/e-learning/shared/identity";
import { institutionDay } from "@/features/e-learning/shared/academic-operations/institution-day";
import TimelineCards from "@/features/e-learning/shared/academic-operations/TimelineCards";
import { panel, primary } from "@/features/e-learning/shared/academic-operations/PageParts";

const STATUS_LABELS: Record<string, string> = { PENDING_LEVEL_ADVISOR: "Awaiting level adviser", PENDING_HOD: "Awaiting HOD", APPROVED: "Approved", REJECTED: "Rejected" };
export default async function StudentDashboardPage() {
  const session = await requireElearningRole(["student"]);
  const profile = await requireStudentProfile(session);
  const scope = await requireAcademicContext(["student"]);
  const [current, timelines, feed, programme] = await Promise.all([
    getCurrentAcademicContext(scope), viewerTimelines(scope), listAcademicAnnouncements(scope),
    profile.programmeId ? scope.db.programme.findUnique({ where: { id: profile.programmeId }, select: { name: true } }) : null,
  ]);
  const [registration, learning, registered] = await Promise.all([
    findRegistration(scope, scope.userId, current),
    current?.session && current.semester ? getStudentEligibleCourses(scope, scope.userId, current, { includeLecturerNames: false }) : [],
    current?.session && current.semester ? getRegisteredCourses(scope, scope.userId, current, { includeLecturerNames: false }) : [],
  ]);
  const today = institutionDay(new Date(timelines.serverNow), timelines.timeZone);
  const insideSemester = !!current?.semester && (!current.semester.startDate || today.isoDate >= current.semester.startDate.toISOString().slice(0, 10)) && (!current.semester.endDate || today.isoDate <= current.semester.endDate.toISOString().slice(0, 10));
  const timetable = insideSemester && current?.session && current.semester ? (await publishedTimetable(scope, current.session.id, current.semester.id, { day: today.weekday })).filter(entry => entry.kind === "LECTURE" || entry.examinationDate?.toISOString().slice(0, 10) === today.isoDate) : [];
  const announcements = feed.announcements.sort((a,b)=>(b.publishedAt?.getTime()??0)-(a.publishedAt?.getTime()??0)).slice(0, 4);
  const identities = await resolveIdentities([...announcements.map(row => row.createdByUserId), ...timetable.flatMap(entry => entry.audiences.flatMap(a => a.curriculumCourse.offerings.flatMap(offering => offering.lecturers.map(lecturer => lecturer.facultyUserId))))]);
  const status = registration ? STATUS_LABELS[registration.status] ?? registration.status : "Not registered yet";
  const metrics = [
    { label: "Learning courses", value: String(learning.length), note: "Available to study", icon: BookOpen, href: "/student/e-learning/my-learning" },
    { label: "Registered courses", value: String(registered.length), note: "Approved by the HOD", icon: GraduationCap, href: "/student/e-learning/my-courses" },
    { label: "Registration status", value: status, note: "", icon: ClipboardCheck, href: "/student/e-learning/course-control/registration-status" },
    { label: "Classes today", value: String(timetable.length), note: today.weekday.toLowerCase(), icon: Clock3, href: "/student/e-learning/timetable" },
  ];
  return <div className="mx-auto max-w-7xl space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Student overview</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">Welcome, {session.user.firstName || session.user.name}</h1><p className="mt-2 text-sm text-gray-500">Your academic overview, course registration and daily learning activities.</p></div><Link className={primary} href="/student/e-learning/my-courses">My Courses <ArrowUpRight size={16} aria-hidden/></Link></header>
    <section className={`${panel} flex flex-wrap items-center justify-between gap-5 bg-gray-50`} aria-label="Academic status"><div><p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Current academic period</p><h2 className="mt-2 text-2xl font-bold text-gray-900">{current?.session?.name ?? "No active session"}<span className="mx-2 font-normal text-gray-400">/</span>{current?.semester?.name ?? "No active semester"}</h2><p className="mt-2 text-sm text-gray-600">{programme?.name ?? "Programme not set"} · {profile.level} Level</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${current?.semester ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>{current?.semester ? "Semester active" : "Awaiting semester setup"}</span></section>
    {!current?.semester && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">No active semester is available. Course registration, current learning courses and timetables will appear after DAPU activates the semester. You can still view available announcements and past registration records.</p>}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Academic summary">{metrics.map(metric => <Link key={metric.label} href={metric.href} className={`${panel} transition hover:border-blue-300`}><div className="flex items-center justify-between gap-3"><p className="text-xs font-medium text-gray-500">{metric.label}</p><metric.icon size={18} className="text-blue-700" aria-hidden/></div><p className="mt-3 text-2xl font-bold tabular-nums text-gray-900">{metric.value}</p>{metric.note && <p className="mt-2 text-xs capitalize text-gray-500">{metric.note}</p>}</Link>)}</section>
    <div className={panel}><TimelineCards {...timelines}/></div>
    <div className="grid items-start gap-6 xl:grid-cols-3">
      <section className={`${panel} space-y-5 xl:col-span-2`} aria-label="Today's timetable"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500"><CalendarDays size={15} aria-hidden/> Today</p><h2 className="mt-2 text-xl font-semibold text-gray-900">Today&apos;s Timetable</h2><p className="mt-1 text-sm text-gray-500">{today.label} · {timelines.timeZone}</p></div><Link href="/student/e-learning/timetable" className="text-sm font-semibold text-blue-700">Full timetable →</Link></div>
        {!timetable.length ? <div className="rounded-xl border border-dashed border-gray-200 px-5 py-8 text-center"><p className="text-sm font-semibold text-gray-700">No classes scheduled today</p><p className="mt-2 text-sm text-gray-500">Your published course schedule will appear here on the relevant day.</p></div> : <div className="divide-y divide-gray-200">{timetable.map(entry => {
          const lecturerIds = [...new Set(entry.audiences.flatMap(a => a.curriculumCourse.offerings.flatMap(offering => offering.lecturers.map(lecturer => lecturer.facultyUserId))))];
          return <article key={entry.id} className="grid gap-3 py-4 sm:grid-cols-[7rem_1fr]" data-testid="today-class"><div><p className="text-sm font-bold tabular-nums text-blue-700">{entry.startTime}</p><p className="mt-1 text-xs tabular-nums text-gray-500">to {entry.endTime}</p></div><div><p className="text-sm font-bold text-gray-900">{entry.course.code}{entry.kind === "EXAMINATION" ? " · Examination" : ""}</p><h3 className="mt-1 text-sm text-gray-700">{entry.course.title}</h3><p className="mt-2 text-xs text-gray-500">{entry.venue}</p>{lecturerIds.length > 0 && <p className="mt-1 text-xs text-gray-500">{lecturerIds.map(id => fullName(identities.get(id))).join(", ")}</p>}</div></article>;
        })}</div>}
      </section>
      <section className={`${panel} space-y-5`} aria-label="Recent announcements"><div className="flex items-start justify-between gap-3"><h2 className="text-xl font-semibold text-gray-900">Recent Announcements</h2><Link className="shrink-0 text-xs font-semibold text-blue-700" href="/student/e-learning/announcements">View all →</Link></div>{!announcements.length ? <p className="text-sm text-gray-500">No announcements for you yet.</p> : <div className="divide-y divide-gray-200">{announcements.map(row => <article key={row.id} className="py-4 first:pt-0"><div className="flex items-start justify-between gap-2"><Link href="/student/e-learning/announcements" className="text-sm font-semibold text-gray-900 hover:text-blue-700">{row.title}</Link>{!row.reads.length && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-600" aria-label="Unread"/>}</div><p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">{row.body}</p><p className="mt-3 text-xs text-gray-500">{fullName(identities.get(row.createdByUserId))} · {row.authorRole === "dapu" ? "DAPU" : "Lecturer"}</p>{row.publishedAt && <time className="mt-1 block text-xs text-gray-500" dateTime={row.publishedAt.toISOString()}>{new Intl.DateTimeFormat("en-GB", { timeZone: timelines.timeZone, dateStyle: "medium" }).format(row.publishedAt)}</time>}</article>)}</div>}</section>
    </div>
  </div>;
}
